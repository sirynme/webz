import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminSession } from "@/lib/api-auth";
import { adminUpdateUserSchema } from "@/lib/validators";
import { User } from "@/models/User";
import { LoginLog } from "@/models/LoginLog";
import { getRequestClientInfo } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Validation Error", message: "Invalid user ID" },
      { status: 422 }
    );
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation Error",
        message: parsed.error.issues[0]?.message ?? "Invalid update payload",
      },
      { status: 422 }
    );
  }

  const target = await User.findById(id);
  if (!target) {
    return NextResponse.json(
      { error: "Not Found", message: "User not found" },
      { status: 404 }
    );
  }

  if (parsed.data.status !== undefined) {
    if (target._id.equals(auth.user._id) && parsed.data.status === "suspended") {
      return NextResponse.json(
        { error: "Bad Request", message: "You cannot suspend your own admin account." },
        { status: 400 }
      );
    }
    target.status = parsed.data.status;
    if (parsed.data.status === "suspended") {
      target.isLoggedIn = false;
    }
  }

  if (parsed.data.plan !== undefined) {
    target.plan = parsed.data.plan;
  }

  if (parsed.data.addCreditsUsd !== undefined) {
    target.creditBalanceUsd = Number(
      (target.creditBalanceUsd + parsed.data.addCreditsUsd).toFixed(4)
    );
  }

  if (parsed.data.forceLogout) {
    target.isLoggedIn = false;
    target.lastLogoutAt = new Date();
    const { ipAddress, userAgent } = getRequestClientInfo(request);
    await LoginLog.create({
      userId: target._id,
      email: target.email,
      role: target.role,
      action: "logout",
      ipAddress,
      userAgent: `Admin force logout (${userAgent})`,
      createdAt: new Date(),
    });
  }

  await target.save();

  return NextResponse.json({
    user: {
      id: target._id.toString(),
      fullName: target.fullName,
      email: target.email,
      company: target.company,
      role: target.role,
      status: target.status,
      plan: target.plan,
      creditBalanceUsd: target.creditBalanceUsd,
      isLoggedIn: target.isLoggedIn,
      lastLoginAt: target.lastLoginAt,
      lastLogoutAt: target.lastLogoutAt,
      loginCount: target.loginCount,
      lastLoginIp: target.lastLoginIp,
    },
  });
}
