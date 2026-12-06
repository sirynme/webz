import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User, type IUser } from "@/models/User";
import { getSessionFromCookies, type SessionPayload } from "@/lib/auth";

export function extractApiToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const url = new URL(request.url);
  const queryToken = url.searchParams.get("token")?.trim();
  return queryToken || null;
}

export async function authenticateApiToken(request: Request): Promise<
  | { ok: true; user: Pick<IUser, "_id" | "email" | "role" | "status" | "plan" | "apiToken" | "creditBalanceUsd" | "verifiedDomains"> }
  | { ok: false; response: NextResponse }
> {
  const token = extractApiToken(request);
  if (!token || !token.startsWith("dwt_")) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Unauthorized",
          message:
            "Missing or invalid DWTor.cloud API token. Provide ?token=dwt_... or Authorization: Bearer dwt_...",
        },
        { status: 401 }
      ),
    };
  }

  await connectDB();
  const user = await User.findOne({ apiToken: token })
    .select("_id email role status plan apiToken creditBalanceUsd verifiedDomains")
    .lean();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Unauthorized",
          message: "Invalid DWTor.cloud API token.",
        },
        { status: 401 }
      ),
    };
  }

  if (user.status === "suspended") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Forbidden",
          message: "Account is suspended. Contact contact@dwtor.cloud.",
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, user };
}

export async function requireAuthenticatedSession(): Promise<
  | { ok: true; session: SessionPayload; user: IUser }
  | { ok: false; response: NextResponse }
> {
  const session = await getSessionFromCookies();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized", message: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  await connectDB();
  const user = await User.findById(session.userId);
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized", message: "Session user no longer exists" },
        { status: 401 }
      ),
    };
  }

  if (user.status === "suspended") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden", message: "Account is suspended" },
        { status: 403 }
      ),
    };
  }

  return { ok: true, session, user };
}

export async function requireAdminSession(): Promise<
  | { ok: true; session: SessionPayload; user: IUser }
  | { ok: false; response: NextResponse }
> {
  const authResult = await requireAuthenticatedSession();
  if (!authResult.ok) return authResult;

  if (authResult.user.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Forbidden", message: "Administrator privileges required" },
        { status: 403 }
      ),
    };
  }

  return authResult;
}
