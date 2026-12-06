"use client";

import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";

type PreviewFeed = "open_news" | "darkweb";

const SAMPLES: Record<
  PreviewFeed,
  {
    label: string;
    endpoint: string;
    cost: string;
    latency: string;
    json: string;
  }
> = {
  open_news: {
    label: "Open Web News",
    endpoint: "GET https://dwtor.cloud/api/v1/news?q=AI+infrastructure&size=2",
    cost: "$0.01 / req",
    latency: "34 ms",
    json: `{
  "meta": {
    "provider": "DWTor.cloud",
    "feed": "open_news",
    "totalResults": 10,
    "costUsd": 0.01
  },
  "records": [
    {
      "recordId": "dwt-news-001",
      "title": "Global AI Infrastructure Spend Accelerates Across Cloud Pipelines",
      "domain": "techledger.example",
      "network": "open",
      "language": "english",
      "country": "US",
      "severity": "low",
      "publishedAt": "2026-12-06T10:12:00Z"
    }
  ]
}`,
  },
  darkweb: {
    label: "Dark Web Threat",
    endpoint: "GET https://dwtor.cloud/api/v1/darkweb?domain=acme-corp.example&severity=critical",
    cost: "$0.05 / req",
    latency: "42 ms",
    json: `{
  "meta": {
    "provider": "DWTor.cloud",
    "feed": "darkweb",
    "totalResults": 3,
    "costUsd": 0.05
  },
  "records": [
    {
      "recordId": "dwt-dark-001",
      "title": "Underground Forum Listing Claims Initial VPN Access to Acme Corp",
      "domain": "acme-corp.example",
      "sourceType": "tor_forum",
      "network": "tor",
      "severity": "critical",
      "entities": {
        "threatActors": ["void_broker"],
        "domains": ["acme-corp.example"]
      }
    }
  ]
}`,
  },
};

export function HeroApiPreview() {
  const [feed, setFeed] = useState<PreviewFeed>("darkweb");
  const [copied, setCopied] = useState(false);

  const active = SAMPLES[feed];

  function handleCopy() {
    navigator.clipboard?.writeText(active.endpoint).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-2xl border border-slate-700/80 bg-[#0B1120]/95 shadow-2xl shadow-cyan-950/30 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-3 sm:px-4">
        <div role="tablist" aria-label="Live API Feed Preview" className="flex items-center gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={feed === "darkweb"}
            onClick={() => setFeed("darkweb")}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              feed === "darkweb"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-400/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            Dark Web Threat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={feed === "open_news"}
            onClick={() => setFeed("open_news")}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              feed === "open_news"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            Open Web News
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300 border border-emerald-500/30">
            200 OK
          </span>
          <span className="text-slate-400">{active.latency}</span>
          <span className="hidden sm:inline text-cyan-300">{active.cost}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#070B14] px-3.5 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 font-mono text-xs text-slate-300">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
          <span className="truncate">{active.endpoint}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy sample endpoint URL"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/50 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className="overflow-x-auto p-3.5 sm:p-4">
        <pre className="font-mono text-xs leading-relaxed text-slate-200">
          <code>{active.json}</code>
        </pre>
      </div>
    </div>
  );
}
