import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { escapeRegex } from "@/lib/query-parser";
import { User } from "@/models/User";

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const isLoggedInParam = url.searchParams.get("isLoggedIn");
  const roleParam = url.searchParams.get("role");
  const statusParam = url.searchParams.get("status");
  const planParam = url.searchParams.get("plan");
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const size = Math.min(
    100,
    Math.max(1, Number.parseInt(url.searchParams.get("size") ?? "20", 10) || 20)
  );

  const filter: Record<string, unknown> = {};

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { fullName: safeRegex },
      { email: safeRegex },
      { company: safeRegex },
      { lastLoginIp: safeRegex },
    ];
  }

  if (isLoggedInParam === "true") filter.isLoggedIn = true;
  if (isLoggedInParam === "false") filter.isLoggedIn = false;
  if (roleParam === "user" || roleParam === "admin") filter.role = roleParam;
  if (statusParam === "active" || statusParam === "suspended") filter.status = statusParam;
  if (planParam === "free" || planParam === "payg" || planParam === "enterprise") {
    filter.plan = planParam;
  }

  const skip = (page - 1) * size;
  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter)
      .sort({ isLoggedIn: -1, lastLoginAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(size)
      .select(
        "fullName email company role status plan creditBalanceUsd verifiedDomains isLoggedIn lastLoginAt lastLogoutAt loginCount lastLoginIp lastUserAgent createdAt"
      )
      .lean(),
  ]);

  return NextResponse.json({
    pagination: {
      page,
      size,
      total,
      totalPages: Math.max(1, Math.ceil(total / size)),
    },
    users: users.map((u) => ({
      id: u._id.toString(),
      fullName: u.fullName,
      email: u.email,
      company: u.company,
      role: u.role,
      status: u.status,
      plan: u.plan,
      creditBalanceUsd: u.creditBalanceUsd,
      verifiedDomains: u.verifiedDomains,
      isLoggedIn: u.isLoggedIn,
      lastLoginAt: u.lastLoginAt,
      lastLogoutAt: u.lastLogoutAt,
      loginCount: u.loginCount,
      lastLoginIp: u.lastLoginIp,
      lastUserAgent: u.lastUserAgent,
      createdAt: u.createdAt,
    })),
  });
}
