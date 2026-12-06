import React from "react";
import type { Metadata } from "next";
import { Types } from "mongoose";
import { getAuthenticatedUserOrRedirect } from "@/lib/server-session";
import { ApiUsageLog } from "@/models/ApiUsageLog";
import { OverviewClient } from "@/components/dashboard/OverviewClient";

export const metadata: Metadata = {
  title: "Developer Console — Token, Credits & Telemetry",
  description: "Manage your DWTor.cloud API token, credit balance, and 7-day usage telemetry.",
};

export default async function DashboardOverviewPage() {
  const user = await getAuthenticatedUserOrRedirect({ loginNext: "/dashboard" });

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);
  sevenDaysAgo.setUTCHours(0, 0, 0, 0);

  const userObjectId = new Types.ObjectId(user.id);

  const [recentLogsRaw, dailyRaw] = await Promise.all([
    ApiUsageLog.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .limit(15)
      .select("-_id endpoint query costUsd statusCode responseTimeMs createdAt")
      .lean(),
    ApiUsageLog.aggregate<{ _id: string; calls: number; spendUsd: number }>([
      {
        $match: {
          userId: userObjectId,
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
  const dailySeries = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setUTCDate(dt.getUTCDate() - i);
    const iso = dt.toISOString().slice(0, 10);
    const hit = dailyMap.get(iso);
    dailySeries.push({
      date: iso,
      label: dt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      calls: hit?.calls ?? 0,
      spendUsd: Number((hit?.spendUsd ?? 0).toFixed(2)),
    });
  }

  const recentLogs = recentLogsRaw.map((l) => ({
    endpoint: l.endpoint,
    query: l.query,
    costUsd: l.costUsd,
    statusCode: l.statusCode,
    responseTimeMs: l.responseTimeMs,
    createdAt: l.createdAt.toISOString(),
  }));

  return (
    <OverviewClient
      fullName={user.fullName}
      email={user.email}
      plan={user.plan}
      initialToken={user.apiToken}
      initialBalanceUsd={user.creditBalanceUsd}
      verifiedDomainsCount={user.verifiedDomains.length}
      dailySeries={dailySeries}
      recentLogs={recentLogs}
    />
  );
}
