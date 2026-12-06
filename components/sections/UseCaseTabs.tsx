"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shield, Award, AlertOctagon, UserCheck, Activity, ArrowRight } from "lucide-react";

interface UseCase {
  id: string;
  label: string;
  headline: string;
  summary: string;
  feeds: string[];
  metric: string;
  icon: React.ComponentType<{ className?: string }>;
}

const USE_CASES: UseCase[] = [
  {
    id: "drp",
    label: "Digital Risk Protection",
    headline: "Detect external attack surface leaks before threat actors weaponize them",
    summary:
      "Continuously scan Tor marketplaces, I2P mirrors, Telegram channels, and stealer logs for exposed corporate domains, VPN endpoints, and third-party vendor breaches.",
    feeds: ["Dark Web Monitoring API", "Breach Monitoring API", "NHI API"],
    metric: "48% faster mean-time-to-contain",
    icon: Shield,
  },
  {
    id: "brand",
    label: "Brand Protection",
    headline: "Spot lookalike phishing kits and counterfeit listings in real time",
    summary:
      "Combine Open Web news/forum monitoring with underground phishing-kit chatter to trigger rapid takedowns and safeguard customer trust.",
    feeds: ["Open Web Forums API", "Dark Web Monitoring API", "News API"],
    metric: "34% drop in phishing conversion",
    icon: Award,
  },
  {
    id: "fraud",
    label: "Fraud Detection",
    headline: "Stop account takeover and stolen payment credential replay at the edge",
    summary:
      "Ingest structured MFA-bypass session cookie alerts and combo-pack telemetry directly into risk engines to force session revocation automatically.",
    feeds: ["MFA Bypass / Cookies API", "Breach Monitoring API"],
    metric: "Real-time cookie replay detection",
    icon: AlertOctagon,
  },
  {
    id: "vip",
    label: "VIP Protection",
    headline: "Protect executives from targeted doxing and social engineering",
    summary:
      "Track executive names, personal domains, and leaked travel/vendor metadata across invite-only Telegram groups and underground forums.",
    feeds: ["Dark Web Answers API", "Dark Web Monitoring API"],
    metric: "Cited executive threat summaries",
    icon: UserCheck,
  },
  {
    id: "soc",
    label: "SOC Triage",
    headline: "Replace noisy darknet scraping with cited JSON answers for analysts",
    summary:
      "Empower Tier-1 and Tier-2 SOC teams with Dark Web Answers API and MCP integrations inside Slack, Splunk, and Elastic SOAR workflows.",
    feeds: ["Dark Web Answers API", "MCP Server Tools", "NHI API"],
    metric: "Sub-second structured triage",
    icon: Activity,
  },
];

export function UseCaseTabs() {
  const [activeId, setActiveId] = useState<string>("drp");
  const active = USE_CASES.find((u) => u.id === activeId) ?? USE_CASES[0];
  const ActiveIcon = active.icon;

  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="Threat Intelligence Use Cases"
        className="flex flex-wrap gap-2"
      >
        {USE_CASES.map((uc) => {
          const isSelected = uc.id === active.id;
          return (
            <button
              key={uc.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(uc.id)}
              className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                isSelected
                  ? "border-cyan-600 bg-slate-950 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {uc.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        aria-label={active.label}
        className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-600/20 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
              <ActiveIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {active.label}
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-950 sm:text-2xl">
              {active.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {active.summary}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {active.feeds.map((feed) => (
                <span
                  key={feed}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-medium text-slate-700"
                >
                  {feed}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Operational Impact
            </p>
            <p className="mt-2 text-lg font-bold text-slate-950">{active.metric}</p>
            <p className="mt-2 text-xs text-slate-600">
              Start querying with $5.00 in free sandbox credits — zero procurement delay.
            </p>
            <Link
              href="/register"
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Launch in Playground
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
