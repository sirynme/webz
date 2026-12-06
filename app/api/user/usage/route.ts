import { NextResponse } from "next/server";
import { requireAuthenticatedSession } from "@/lib/api-auth";
import { ApiUsageLog } from "@/models/ApiUsageLog";

export async function GET() {
  const auth = await requireAuthenticatedSession();
  if (!auth.ok) return auth.response;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
  sevenDaysAgo.setUTCHours(0, 0, 0, 0);

  const [recentLogs, dailyRaw] = await Promise.all([
    ApiUsageLog.find({ userId: auth.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("-_id endpoint query costUsd statusCode responseTimeMs createdAt")
      .lean(),
    ApiUsageLog.aggregate<{
      _id: string;
      calls: number;
      spendUsd: number;
    }>([
      {
        $match: {
          userId: auth.user._id,
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          calls: { $sum: 1 },
          spendUsd: { $sum: "$costUsd" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const dailyMap = new Map(dailyRaw.map((d) => [d._id, d]));
  const dailySeries: Array<{ date: string; label: string; calls: number; spendUsd: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setUTCDate(dt.getUTCDate() - i);
    const iso = dt.toISOString().slice(0, 10);
    const hit = dailyMap.get(iso);
    dailySeries.push({
      date: iso,
      label: dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
      calls: hit?.calls ?? 0,
      spendUsd: Number((hit?.spendUsd ?? 0).toFixed(2)),
    });
  }

  return NextResponse.json({
    creditBalanceUsd: auth.user.creditBalanceUsd,
    dailySeries,
    recentLogs,
  });
}
