import { Types } from "mongoose";
import { User } from "@/models/User";
import { ApiUsageLog } from "@/models/ApiUsageLog";

export const ENDPOINT_COSTS_USD: Record<string, number> = {
  "/api/v1/news": 0.01,
  "/api/v1/forums": 0.01,
  "/api/v1/blogs": 0.01,
  "/api/v1/darkweb": 0.05,
  "/api/v1/breaches": 0.05,
  "/api/v1/nhi": 0.05,
  "/api/v1/cookies": 0.05,
  "/api/v1/darkweb-answers": 0.1,
};

export function getEndpointCost(endpoint: string): number {
  return ENDPOINT_COSTS_USD[endpoint] ?? 0.01;
}

export async function deductCreditsIfSufficient(
  userId: Types.ObjectId | string,
  costUsd: number
): Promise<{ success: boolean; remainingBalance: number }> {
  const updated = await User.findOneAndUpdate(
    {
      _id: userId,
      status: "active",
      creditBalanceUsd: { $gte: costUsd },
    },
    [
      {
        $set: {
          creditBalanceUsd: {
            $round: [{ $subtract: ["$creditBalanceUsd", costUsd] }, 4],
          },
        },
      },
    ],
    { returnDocument: "after", select: "creditBalanceUsd", updatePipeline: true }
  ).lean();

  if (!updated) {
    const existing = await User.findById(userId)
      .select("creditBalanceUsd")
      .lean();
    return {
      success: false,
      remainingBalance: existing?.creditBalanceUsd ?? 0,
    };
  }

  return {
    success: true,
    remainingBalance: updated.creditBalanceUsd,
  };
}

export async function logApiUsage(entry: {
  userId: Types.ObjectId | string;
  apiToken: string;
  endpoint: string;
  query: string;
  costUsd: number;
  statusCode: number;
  responseTimeMs: number;
}): Promise<void> {
  await ApiUsageLog.create({
    userId: entry.userId,
    apiToken: entry.apiToken,
    endpoint: entry.endpoint,
    query: entry.query.slice(0, 300),
    costUsd: entry.costUsd,
    statusCode: entry.statusCode,
    responseTimeMs: entry.responseTimeMs,
    createdAt: new Date(),
  });
}
