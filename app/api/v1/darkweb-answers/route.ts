import { NextResponse } from "next/server";
import { authenticateApiToken } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { deductCreditsIfSufficient, getEndpointCost, logApiUsage } from "@/lib/credits";
import { buildIntelMongoFilter } from "@/lib/query-parser";
import { darkWebAnswersQuerySchema } from "@/lib/validators";
import { WebIntelRecord } from "@/models/WebIntelRecord";

export async function GET(request: Request) {
  const startedAt = Date.now();
  const endpoint = "/api/v1/darkweb-answers";

  const auth = await authenticateApiToken(request);
  if (!auth.ok) {
    return auth.response;
  }

  const rate = checkRateLimit(`v1:${auth.user.apiToken}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too Many Requests", message: "API rate limit exceeded." },
      { status: 429 }
    );
  }

  const url = new URL(request.url);
  const rawParams = Object.fromEntries(url.searchParams.entries());
  const parsed = darkWebAnswersQuerySchema.safeParse(rawParams);

  if (!parsed.success) {
    await logApiUsage({
      userId: auth.user._id,
      apiToken: auth.user.apiToken,
      endpoint,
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

  const costUsd = getEndpointCost(endpoint);
  if (auth.user.creditBalanceUsd < costUsd) {
    await logApiUsage({
      userId: auth.user._id,
      apiToken: auth.user.apiToken,
      endpoint,
      query: url.search.slice(0, 300),
      costUsd: 0,
      statusCode: 429,
      responseTimeMs: Date.now() - startedAt,
    });
    return NextResponse.json(
      {
        error: "Insufficient Credits",
        message: `Credit balance ($${auth.user.creditBalanceUsd.toFixed(2)}) is below endpoint cost ($${costUsd.toFixed(2)}).`,
        creditBalanceUsd: auth.user.creditBalanceUsd,
        requiredUsd: costUsd,
      },
      { status: 429 }
    );
  }

  const filter = buildIntelMongoFilter({
    feed: "darkweb",
    q: parsed.data.q,
    network: parsed.data.network,
    severity: parsed.data.severity,
    domain: parsed.data.domain,
  });

  const records = await WebIntelRecord.find(filter)
    .sort({ publishedAt: -1 })
    .limit(parsed.data.size)
    .select("-_id -__v")
    .lean();

  const deduction = await deductCreditsIfSufficient(auth.user._id, costUsd);
  if (!deduction.success) {
    await logApiUsage({
      userId: auth.user._id,
      apiToken: auth.user.apiToken,
      endpoint,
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

  const networks = Array.from(new Set(records.map((r) => r.network)));
  const actors = Array.from(
    new Set(records.flatMap((r) => r.entities?.threatActors ?? []))
  );
  const highestSeverity = records.some((r) => r.severity === "critical")
    ? "critical"
    : records.some((r) => r.severity === "high")
      ? "high"
      : records.some((r) => r.severity === "medium")
        ? "medium"
        : "low";

  const summary =
    records.length === 0
      ? `No underground mentions matched "${parsed.data.q}" across monitored Tor, I2P, and Telegram sources.`
      : `DWTor.cloud identified ${records.length} dark web intelligence mention(s) matching "${parsed.data.q}" across ${networks.join(", ")} channels (highest severity: ${highestSeverity}). ${actors.length > 0 ? `Observed threat actors: ${actors.join(", ")}.` : ""} Key signal: ${records[0]?.title}.`;

  const citations = records.map((r, index) => ({
    citationId: index + 1,
    recordId: r.recordId,
    title: r.title,
    network: r.network,
    sourceType: r.sourceType,
    severity: r.severity,
    domain: r.domain,
    url: r.url,
    publishedAt: r.publishedAt,
  }));

  const responseTimeMs = Date.now() - startedAt;
  await logApiUsage({
    userId: auth.user._id,
    apiToken: auth.user.apiToken,
    endpoint,
    query: url.search.slice(0, 300),
    costUsd,
    statusCode: 200,
    responseTimeMs,
  });

  return NextResponse.json({
    meta: {
      provider: "DWTor.cloud",
      endpoint,
      query: parsed.data.q,
      costUsd,
      creditBalanceUsd: deduction.remainingBalance,
      responseTimeMs,
    },
    answer: {
      query: parsed.data.q,
      riskLevel: records.length > 0 ? highestSeverity : "none",
      summary,
      networksObserved: networks,
      threatActors: actors,
      citationsCount: citations.length,
    },
    citations,
  });
}
