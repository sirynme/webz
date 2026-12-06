import { NextResponse } from "next/server";
import { requireAuthenticatedSession } from "@/lib/api-auth";
import { domainSchema } from "@/lib/validators";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const auth = await requireAuthenticatedSession();
  if (!auth.ok) return auth.response;

  const body: unknown = await request.json().catch(() => null);
  const parsed = domainSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation Error",
        message: parsed.error.issues[0]?.message ?? "Invalid domain",
      },
      { status: 422 }
    );
  }

  const updated = await User.findByIdAndUpdate(
    auth.user._id,
    { $addToSet: { verifiedDomains: parsed.data.domain } },
    { returnDocument: "after", select: "verifiedDomains" }
  ).lean();

  return NextResponse.json({
    verifiedDomains: updated?.verifiedDomains ?? [],
  });
}

export async function DELETE(request: Request) {
  const auth = await requireAuthenticatedSession();
  if (!auth.ok) return auth.response;

  const body: unknown = await request.json().catch(() => null);
  const parsed = domainSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation Error",
        message: parsed.error.issues[0]?.message ?? "Invalid domain",
      },
      { status: 422 }
    );
  }

  const updated = await User.findByIdAndUpdate(
    auth.user._id,
    { $pull: { verifiedDomains: parsed.data.domain } },
    { returnDocument: "after", select: "verifiedDomains" }
  ).lean();

  return NextResponse.json({
    verifiedDomains: updated?.verifiedDomains ?? [],
  });
}
