import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { User } from "@/models/User";
import { LoginLog } from "@/models/LoginLog";
import { ApiUsageLog } from "@/models/ApiUsageLog";
import { SalesInquiry } from "@/models/SalesInquiry";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
  sevenDaysAgo.setUTCHours(0, 0, 0, 0);

  const [
    totalUsers,
    loggedInUsers,
    logins24h,
    totalApiCalls,
    revenueAgg,
    activeCreditsAgg,
    openInquiries,
    recentLogins,
    dailyLoginsRaw,
    dailyApiRaw,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isLoggedIn: true }),
    LoginLog.countDocuments({
      action: "login",
      createdAt: { $gte: twentyFourHoursAgo },
    }),
    ApiUsageLog.countDocuments(),
    ApiUsageLog.aggregate<{ _id: null; totalRevenue: number }>([
      { $match: { statusCode: 200 } },
      { $group: { _id: null, totalRevenue: { $sum: "$costUsd" } } },
    ]),
    User.aggregate<{ _id: null; totalCredits: number }>([
      { $group: { _id: null, totalCredits: { $sum: "$creditBalanceUsd" } } },
    ]),
    SalesInquiry.countDocuments({ status: "new" }),
    LoginLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("userId email role action ipAddress userAgent createdAt")
      .lean(),
    LoginLog.aggregate<{ _id: string; logins: number; failedLogins: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          logins: {
            $sum: { $cond: [{ $eq: ["$action", "login"] }, 1, 0] },
          },
          failedLogins: {
            $sum: { $cond: [{ $eq: ["$action", "failed_login"] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ApiUsageLog.aggregate<{ _id: string; apiCalls: number; revenueUsd: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          apiCalls: { $sum: 1 },
          revenueUsd: { $sum: "$costUsd" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const loginMap = new Map(dailyLoginsRaw.map((d) => [d._id, d]));
  const apiMap = new Map(dailyApiRaw.map((d) => [d._id, d]));

  const chartSeries: Array<{
    date: string;
    label: string;
    logins: number;
    failedLogins: number;
    apiCalls: number;
    revenueUsd: number;
  }> = [];

  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setUTCDate(dt.getUTCDate() - i);
    const iso = dt.toISOString().slice(0, 10);
    const l = loginMap.get(iso);
    const a = apiMap.get(iso);
    chartSeries.push({
      date: iso,
      label: dt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      logins: l?.logins ?? 0,
      failedLogins: l?.failedLogins ?? 0,
      apiCalls: a?.apiCalls ?? 0,
      revenueUsd: Number((a?.revenueUsd ?? 0).toFixed(2)),
    });
  }

  return NextResponse.json({
    kpis: {
      totalUsers,
      loggedInUsers,
      logins24h,
      totalApiCalls,
      totalCreditRevenueUsd: Number((revenueAgg[0]?.totalRevenue ?? 0).toFixed(2)),
      activeCreditsUsd: Number((activeCreditsAgg[0]?.totalCredits ?? 0).toFixed(2)),
      openInquiries,
    },
    chartSeries,
    recentLogins: recentLogins.map((log) => ({
      id: log._id.toString(),
      userId: log.userId?.toString() ?? null,
      email: log.email,
      role: log.role,
      action: log.action,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      createdAt: log.createdAt,
    })),
  });
}
