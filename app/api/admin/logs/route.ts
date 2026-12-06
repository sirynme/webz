import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { escapeRegex } from "@/lib/query-parser";
import { LoginLog } from "@/models/LoginLog";

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const actionParam = url.searchParams.get("action");
  const search = url.searchParams.get("search")?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const size = Math.min(
    100,
    Math.max(1, Number.parseInt(url.searchParams.get("size") ?? "30", 10) || 30)
  );

  const filter: Record<string, unknown> = {};
  if (
    actionParam === "login" ||
    actionParam === "logout" ||
    actionParam === "failed_login"
  ) {
    filter.action = actionParam;
  }
  if (search) {
    const safe = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ email: safe }, { ipAddress: safe }, { userAgent: safe }];
  }

  const skip = (page - 1) * size;
  const [total, logs] = await Promise.all([
    LoginLog.countDocuments(filter),
    LoginLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(size)
      .select("userId email role action ipAddress userAgent createdAt")
      .lean(),
  ]);

  return NextResponse.json({
    pagination: {
      page,
      size,
      total,
      totalPages: Math.max(1, Math.ceil(total / size)),
    },
    logs: logs.map((l) => ({
      id: l._id.toString(),
      userId: l.userId?.toString() ?? null,
      email: l.email,
      role: l.role,
      action: l.action,
      ipAddress: l.ipAddress,
      userAgent: l.userAgent,
      createdAt: l.createdAt,
    })),
  });
}
