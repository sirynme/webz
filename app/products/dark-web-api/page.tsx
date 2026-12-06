import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ShieldAlert,
  DatabaseZap,
  KeyRound,
  Cookie,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { UseCaseTabs } from "@/components/sections/UseCaseTabs";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";

export const metadata: Metadata = {
  title: "Dark Web Data APIs — Monitoring, Breaches, NHI & Cookies",
  description:
    "Self-service Dark Web APIs covering Tor forums, I2P mirrors, Telegram threat channels, stealer logs, leaked API secrets, and MFA-bypass session cookies.",
};

const API_MODULES = [
  {
    id: "monitoring",
    name: "Dark Web Monitoring API",
    endpoint: "/api/v1/darkweb",
    cost: "$0.05 / req",
    icon: ShieldAlert,
    summary:
      "Continuously track mentions of your brand, domains, ASN ranges, and executives across Tor onion forums, I2P paste mirrors, closed marketplaces, and Telegram channels.",
    highlights: [
      "Filter by network (tor, i2p, telegram) and severity (low to critical)",
      "Extracted threat actor handles and target domain entities",
      "Real-time cursor polling ready for SIEM & SOAR pipelines",
    ],
    sampleParam: "?domain=acme-corp.example&network=tor&severity=critical",
  },
  {
    id: "breaches",
    name: "Data Breach Monitoring API",
    endpoint: "/api/v1/breaches",
    cost: "$0.05 / req",
    icon: DatabaseZap,
    summary:
      "Receive structured alerts when corporate employee emails, partner portals, or staging accounts appear in third-party breach dumps and combo archives.",
    highlights: [
      "Domain-scoped search across verified corporate domains",
      "Identifies stealer log vs historical compilation source type",
      "Redacted, compliance-safe JSON payload for automated password resets",
    ],
    sampleParam: "?domain=finbank-demo.example&severity=high",
  },
  {
    id: "nhi",
    name: "Non-Human Identity (NHI) API",
    endpoint: "/api/v1/nhi",
    cost: "$0.05 / req",
    icon: KeyRound,
    summary:
      "Detect exposed machine credentials — AWS IAM keys, GitHub PATs, Stripe keys, Slack OAuth tokens, and database connection strings — before attackers pivot into cloud infrastructure.",
    highlights: [
      "Classifies secretTypes (AWS_ACCESS_KEY, GITHUB_PAT, MONGODB_URI)",
      "Redacts raw secret material while preserving prefix & context",
      "Surfaces CI/CD and contractor workstation exposure early",
    ],
    sampleParam: "?domain=acme-corp.example",
  },
  {
    id: "cookies",
    name: "MFA Bypass / Leaked Cookies API",
    endpoint: "/api/v1/cookies",
    cost: "$0.05 / req",
    icon: Cookie,
    summary:
      "Spot active Okta, Microsoft Entra ID, Google Workspace, and AWS Console session cookies extracted by infostealer malware so your SOC can revoke sessions before replay.",
    highlights: [
      "Detects high-risk session cookie families (sid, ESTSAUTH, CF_Authorization)",
      "Maps impacted SSO subdomains and host workstation context",
      "Stops MFA-bypass account takeover without relying on password changes",
    ],
    sampleParam: "?domain=acme-corp.example&severity=critical",
  },
  {
    id: "answers",
    name: "Dark Web Answers API",
    endpoint: "/api/v1/darkweb-answers",
    cost: "$0.10 / req",
    icon: Sparkles,
    summary:
      "Ask natural-language or domain queries and receive a synthesized threat briefing paired with direct, verifiable citations to underlying dark web records.",
    highlights: [
      "Aggregates observed networks, threat actors, and peak risk level",
      "Includes numbered citation objects with recordId, url, and timestamp",
      "Designed for AI SOC copilots, executive briefs, and MCP agents",
    ],
    sampleParam: "?q=acme-corp.example",
  },
];

const DARK_WEB_FAQS: FaqItem[] = [
  {
    question: "How quickly can I start querying the Dark Web APIs?",
    answer:
      "Immediately. Create a free account to receive an active dwt_ API token and $5.00 in sandbox credits. All 5 Dark Web endpoints are self-service with zero sales gatekeeping.",
  },
  {
    question: "Are raw passwords or unredacted secrets returned in responses?",
    answer:
      "No. DWTor.cloud normalizes and redacts sensitive credential and secret material so your SIEM, SOAR, and compliance pipelines receive actionable indicators safely.",
  },
  {
    question: "What networks and sources are covered?",
    answer:
      "DWTor.cloud indexes 23M+ monthly dark web posts across 4.2M closed forums, 1.5M hacking posts, Tor onion marketplaces, I2P paste mirrors, invite-only Telegram groups, and infostealer log telemetry.",
  },
  {
    question: "How does credit deduction work if a request has invalid parameters?",
    answer:
      "You are only charged on successful HTTP 200 responses. Invalid parameters (422), unauthorized requests (401), or insufficient-credit rejections (429) incur $0.00 cost.",
  },
];

export default function DarkWebApiProductPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-[#070B14] dwtor-grid-bg py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-300">
              Self-Service Dark Web Intelligence Suite
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
              5 Dark Web APIs Built for Automated Threat Defense
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Monitor underground Tor forums, Telegram channels, breach dumps, leaked
              Non-Human Identities, and MFA-bypass session cookies through a single
              REST API at{" "}
              <code className="font-mono text-cyan-300">https://dwtor.cloud/api/v1/</code>.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-6 text-sm font-semibold text-slate-950"
              >
                Start Free ($5 Credits)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/docs#dark-web-api"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-6 text-sm font-semibold text-white hover:border-slate-500"
              >
                Read Dark Web API Docs
              </Link>
            </div>
          </div>

          {/* Coverage Metrics */}
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5">
              <p className="text-2xl font-bold text-white sm:text-3xl">23M+</p>
              <p className="mt-1 text-xs text-slate-400">Monthly Dark Web Posts</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5">
              <p className="text-2xl font-bold text-cyan-400 sm:text-3xl">4.2M</p>
              <p className="mt-1 text-xs text-slate-400">Closed Forum Sources</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5">
              <p className="text-2xl font-bold text-indigo-400 sm:text-3xl">1.5M</p>
              <p className="mt-1 text-xs text-slate-400">Hacking Posts Indexed</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-5">
              <p className="text-2xl font-bold text-emerald-400 sm:text-3xl">&lt;50ms</p>
              <p className="mt-1 text-xs text-slate-400">Median JSON Query Latency</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Self-Service Dark Web Modules */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              API Capabilities &amp; Endpoints
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Every endpoint shares consistent Bearer authentication, Zod query validation,
              and clean JSON schemas.
            </p>
          </div>

          <div className="mt-10 space-y-6">
            {API_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <article
                  key={mod.id}
                  id={mod.id}
                  className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
                >
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-950">{mod.name}</h3>
                        <span className="rounded-full border border-cyan-600/20 bg-cyan-50 px-3 py-0.5 font-mono text-xs font-semibold text-cyan-800">
                          {mod.cost}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                        {mod.summary}
                      </p>

                      <ul className="mt-4 space-y-2">
                        {mod.highlights.map((hl) => (
                          <li key={hl} className="flex items-start gap-2 text-sm text-slate-700">
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600"
                              aria-hidden="true"
                            />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-5">
                      <div className="rounded-xl border border-slate-800 bg-[#0B1120] p-4 text-slate-100">
                        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          Endpoint Request
                        </p>
                        <div className="mt-2 overflow-x-auto">
                          <pre className="font-mono text-xs text-cyan-300">
                            <code>{`GET https://dwtor.cloud${mod.endpoint}${mod.sampleParam}`}</code>
                          </pre>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Link
                            href="/dashboard/playground"
                            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-cyan-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                          >
                            Test in Playground
                          </Link>
                          <Link
                            href="/docs"
                            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-700 px-3.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                          >
                            Schema Reference
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Use-Case Switcher */}
      <section className="border-t border-slate-200 bg-slate-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            How Teams Deploy DWTor.cloud Dark Web APIs
          </h2>
          <UseCaseTabs />
        </div>
      </section>

      {/* Dark Web FAQ */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Dark Web API Frequently Asked Questions
          </h2>
          <div className="mt-6">
            <FaqAccordion items={DARK_WEB_FAQS} />
          </div>
        </div>
      </section>
    </>
  );
}
