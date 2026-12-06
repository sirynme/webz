"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";

type PricingTrack = "darkweb" | "openweb";

interface Tier {
  name: string;
  price: string;
  period: string;
  badge?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  recommended?: boolean;
}

const TRACKS: Record<
  PricingTrack,
  {
    label: string;
    subtitle: string;
    tiers: Tier[];
  }
> = {
  darkweb: {
    label: "Dark Web APIs",
    subtitle:
      "Self-service cyber intelligence across Tor forums, I2P, Telegram, Breaches, NHI secrets, MFA-bypass cookies, and Dark Web Answers.",
    tiers: [
      {
        name: "Free Sandbox",
        price: "$0",
        period: "/ month",
        description: "Test all 5 Dark Web APIs immediately with $5.00 in free credits.",
        features: [
          "$5.00 free sandbox credits included",
          "Up to 100 Dark Web / Breach / NHI / Cookie calls",
          "Instant dwt_ API token & Live Playground",
          "Full query syntax & severity filtering",
        ],
        ctaLabel: "Start for Free",
        ctaHref: "/register",
      },
      {
        name: "Scale / Pay As You Go",
        price: "Pay-Per-Call",
        period: "from $0.05 / req",
        badge: "Recommended",
        recommended: true,
        description:
          "Transparent usage-based metering for SOC teams, MSSPs, and threat platforms.",
        features: [
          "$0.05/req for Dark Web, Breaches, NHI & Cookies",
          "$0.10/req for Dark Web Answers with citations",
          "Zero charge on 4xx validation or empty errors",
          "On-demand credit top-ups & usage telemetry",
        ],
        ctaLabel: "Create PAYG Account",
        ctaHref: "/register",
      },
      {
        name: "High Volume / OEM Enterprise",
        price: "Custom",
        period: "annual volume",
        description:
          "Dedicated throughput, multi-tenant domain quotas, and raw archive licensing.",
        features: [
          "Volume-discounted per-call & flat-rate tiers",
          "100+ monitored corporate domains & webhooks",
          "Dedicated MCP server & custom SLA (99.95%)",
          "Direct engineering channel & security review",
        ],
        ctaLabel: "Talk to Sales",
        ctaHref: "/contact?interest=OEM+%2F+High+Volume",
      },
    ],
  },
  openweb: {
    label: "Open Web APIs",
    subtitle:
      "Real-time News, Blogs, and Public Forums JSON feeds for AI RAG pipelines, media monitoring, and market analytics.",
    tiers: [
      {
        name: "Free Sandbox",
        price: "$0",
        period: "/ month",
        description: "Prototype AI RAG and news ingestion flows with $5.00 free credits.",
        features: [
          "$5.00 free sandbox credits included",
          "Up to 500 Open Web API calls ($0.01/req)",
          "Language, country & date-range filtering",
          "Instant dwt_ API token & JSON/CSV export",
        ],
        ctaLabel: "Start for Free",
        ctaHref: "/register",
      },
      {
        name: "Scale / Pay As You Go",
        price: "Pay-Per-Call",
        period: "$0.01 / req",
        badge: "Recommended",
        recommended: true,
        description:
          "Predictable per-request pricing for growing AI agents, analytics apps, and teams.",
        features: [
          "$0.01/req across News, Blogs & Forums APIs",
          "Up to 50 structured records per page",
          "Zero charge on 422 / 401 responses",
          "Real-time 7-day usage charts in Console",
        ],
        ctaLabel: "Start Building",
        ctaHref: "/register",
      },
      {
        name: "High Volume / OEM Enterprise",
        price: "Custom",
        period: "bulk & archive",
        description:
          "Historical Web Archive datasets and continuous streaming for foundation models.",
        features: [
          "Multi-year Historical Web Archive dumps",
          "Custom OEM redistribution & embedding rights",
          "Dedicated high-concurrency API gateways",
          "Dedicated solutions architect",
        ],
        ctaLabel: "Contact Enterprise Sales",
        ctaHref: "/contact?interest=Open+Web+APIs",
      },
    ],
  },
};

export function PricingClient() {
  const [track, setTrack] = useState<PricingTrack>("darkweb");
  const active = TRACKS[track];

  return (
    <div>
      {/* Dual Tab Switcher */}
      <div className="flex flex-col items-center">
        <div
          role="tablist"
          aria-label="API Pricing Category"
          className="inline-flex rounded-2xl border border-slate-700 bg-[#0B1120] p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={track === "openweb"}
            onClick={() => setTrack("openweb")}
            className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold transition ${
              track === "openweb"
                ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Open Web APIs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={track === "darkweb"}
            onClick={() => setTrack("darkweb")}
            className={`min-h-[44px] rounded-xl px-5 py-2 text-sm font-semibold transition ${
              track === "darkweb"
                ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Dark Web APIs
          </button>
        </div>

        <p className="mt-4 max-w-2xl text-center text-sm text-slate-300 sm:text-base">
          {active.subtitle}
        </p>
      </div>

      {/* 3-Tier Cards */}
      <div
        role="tabpanel"
        aria-label={active.label}
        className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {active.tiers.map((tier) => (
          <article
            key={tier.name}
            className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-8 ${
              tier.recommended
                ? "border-2 border-cyan-400 bg-[#0B1120] text-white shadow-2xl shadow-cyan-950/40"
                : "border border-slate-800 bg-[#0B1120]/80 text-slate-100"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">{tier.name}</h2>
                {tier.badge && (
                  <span className="rounded-full bg-cyan-500 px-3 py-0.5 text-xs font-bold text-slate-950">
                    {tier.badge}
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {tier.price}
                </span>
                <span className="text-sm text-slate-400">{tier.period}</span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {tier.description}
              </p>

              <ul className="mt-6 space-y-3 border-t border-slate-800 pt-6">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={tier.ctaHref}
              className={`mt-8 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition ${
                tier.recommended
                  ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 hover:from-cyan-400 hover:to-indigo-400"
                  : "border border-slate-700 bg-slate-900 text-white hover:border-cyan-500/60"
              }`}
            >
              {tier.ctaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
