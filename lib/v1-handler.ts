import { NextResponse } from "next/server";
import type { z } from "zod";
import { authenticateApiToken } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { deductCreditsIfSufficient, getEndpointCost, logApiUsage } from "@/lib/credits";
import { buildIntelMongoFilter } from "@/lib/query-parser";
import { WebIntelRecord, type IntelFeed, type IntelNetwork, type IntelSeverity } from "@/models/WebIntelRecord";

interface ParsedIntelParams {
  q?: string;
  language?: string;
  country?: string;
  from?: string;
  network?: IntelNetwork;
  severity?: IntelSeverity;
  domain?: string;
  size: number;
  page: number;
}

export async function handleIntelFeedRequest(
  request: Request,
  config: {
    endpoint: string;
    feed: IntelFeed;
    schema: z.ZodType<ParsedIntelParams>;
  }
): Promise<NextResponse> {
  const startedAt = Date.now();
  const auth = await authenticateApiToken(request);
  if (!auth.ok) {
    return auth.response;
  }

  const rate = checkRateLimit(`v1:${auth.user.apiToken}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too Many Requests", message: "API rate limit exceeded. Try again shortly." },
      { status: 429 }
    );
  }

  const url = new URL(request.url);
  const rawParams = Object.fromEntries(url.searchParams.entries());
  const parsed = config.schema.safeParse(rawParams);

  if (!parsed.success) {
    await logApiUsage({
      userId: auth.user._id,
      apiToken: auth.user.apiToken,
      endpoint: config.endpoint,
      query: url.search.slice(0, 300),
      costUsd: 0,
      statusCode: 422,
      responseTimeMs: Date.now() - startedAt,
    });
    return NextResponse.json(
      {
        error: "Unprocessable Entity",
        message: parsed.error.issues[0]?.message ?? "Invalid query parameters",
        issues: parsed.error.issues,
      },
      { status: 422 }
    );
  }

  const costUsd = getEndpointCost(config.endpoint);
  if (auth.user.creditBalanceUsd < costUsd) {
    await logApiUsage({
      userId: auth.user._id,
      apiToken: auth.user.apiToken,
      endpoint: config.endpoint,
      query: url.search.slice(0, 300),
      costUsd: 0,
      statusCode: 429,
      responseTimeMs: Date.now() - startedAt,
    });
    return NextResponse.json(
      {
        error: "Insufficient Credits",
        message: `Credit balance ($${auth.user.creditBalanceUsd.toFixed(2)}) is below endpoint cost ($${costUsd.toFixed(2)}). Top up in /dashboard.`,
        creditBalanceUsd: auth.user.creditBalanceUsd,
        requiredUsd: costUsd,
      },
      { status: 429 }
    );
  }

  const filter = buildIntelMongoFilter({
    feed: config.feed,
    q: parsed.data.q,
    language: parsed.data.language,
    country: parsed.data.country,
    from: parsed.data.from,
    network: parsed.data.network,
    severity: parsed.data.severity,
    domain: parsed.data.domain,
  });

  const skip = (parsed.data.page - 1) * parsed.data.size;
  const [totalResults, records] = await Promise.all([
    WebIntelRecord.countDocuments(filter),
    WebIntelRecord.find(filter)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(parsed.data.size)
      .select("-_id -__v")
      .lean(),
  ]);

  const deduction = await deductCreditsIfSufficient(auth.user._id, costUsd);
  if (!deduction.success) {
    await logApiUsage({
      userId: auth.user._id,
      apiToken: auth.user.apiToken,
      endpoint: config.endpoint,
      query: url.search.slice(0, 300),
      costUsd: 0,
      statusCode: 429,
      responseTimeMs: Date.now() - startedAt,
    });
    return NextResponse.json(
      {
        error: "Insufficient Credits",
        message: "Credit balance exhausted during request processing.",
        creditBalanceUsd: deduction.remainingBalance,
      },
      { status: 429 }
    );
  }

  const responseTimeMs = Date.now() - startedAt;
  await logApiUsage({
    userId: auth.user._id,
    apiToken: auth.user.apiToken,
    endpoint: config.endpoint,
    query: url.search.slice(0, 300),
    costUsd,
    statusCode: 200,
    responseTimeMs,
  });

  return NextResponse.json({
    meta: {
      provider: "DWTor.cloud",
      endpoint: config.endpoint,
      feed: config.feed,
      page: parsed.data.page,
      size: parsed.data.size,
      totalResults,
      returnedResults: records.length,
      costUsd,
      creditBalanceUsd: deduction.remainingBalance,
      responseTimeMs,
    },
    records,
  });
}
