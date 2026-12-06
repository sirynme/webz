import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminSession } from "@/lib/api-auth";
import { LoginLog } from "@/models/LoginLog";
import { User } from "@/models/User";

export async function GET(
  _request: Request,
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

  const [user, logs] = await Promise.all([
    User.findById(id)
      .select("fullName email role status plan isLoggedIn loginCount lastLoginAt lastLoginIp")
      .lean(),
    LoginLog.find({ userId: id })
      .sort({ createdAt: -1 })
      .limit(100)
      .select("email role action ipAddress userAgent createdAt")
      .lean(),
  ]);

  if (!user) {
    return NextResponse.json(
      { error: "Not Found", message: "User not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    user: {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
      plan: user.plan,
      isLoggedIn: user.isLoggedIn,
      loginCount: user.loginCount,
      lastLoginAt: user.lastLoginAt,
      lastLoginIp: user.lastLoginIp,
    },
    logs: logs.map((l) => ({
      id: l._id.toString(),
      email: l.email,
      role: l.role,
      action: l.action,
      ipAddress: l.ipAddress,
      userAgent: l.userAgent,
      createdAt: l.createdAt,
    })),
  });
}
