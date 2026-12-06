import type { IntelFeed, IntelNetwork, IntelSeverity } from "@/models/WebIntelRecord";

/**
 * Escapes special RegExp metacharacters to prevent ReDoS and NoSQL regex injection.
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface IntelFilterParams {
  feed: IntelFeed;
  q?: string;
  language?: string;
  country?: string;
  from?: string;
  network?: IntelNetwork;
  severity?: IntelSeverity;
  domain?: string;
}

export function buildIntelMongoFilter(params: IntelFilterParams): Record<string, unknown> {
  const filter: Record<string, unknown> = { feed: params.feed };

  if (params.language) {
    filter.language = params.language.toLowerCase();
  }
  if (params.country) {
    filter.country = params.country.toUpperCase();
  }
  if (params.network) {
    filter.network = params.network;
  }
  if (params.severity) {
    filter.severity = params.severity;
  }
  if (params.from) {
    const parsedDate = new Date(params.from);
    if (!Number.isNaN(parsedDate.getTime())) {
      filter.publishedAt = { $gte: parsedDate };
    }
  }
  if (params.domain) {
    const safeDomain = escapeRegex(params.domain.toLowerCase());
    const domainRegex = new RegExp(safeDomain, "i");
    filter.$and = [
      {
        $or: [
          { domain: domainRegex },
          { "entities.domains": domainRegex },
        ],
      },
    ];
  }
  if (params.q) {
    const safeQuery = escapeRegex(params.q);
    const queryRegex = new RegExp(safeQuery, "i");
    const qClause = {
      $or: [
        { title: queryRegex },
        { text: queryRegex },
        { domain: queryRegex },
        { "entities.domains": queryRegex },
        { "entities.threatActors": queryRegex },
        { "entities.secretTypes": queryRegex },
      ],
    };
    if (Array.isArray(filter.$and)) {
      filter.$and.push(qClause);
    } else {
      filter.$and = [qClause];
    }
  }

  return filter;
}
