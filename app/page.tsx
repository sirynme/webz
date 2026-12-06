import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Newspaper,
  FileText,
  MessageSquare,
  Archive,
  ShieldAlert,
  DatabaseZap,
  KeyRound,
  Cookie,
  Sparkles,
  CheckCircle2,
  Quote,
} from "lucide-react";
import { HeroApiPreview } from "@/components/sections/HeroApiPreview";
import { UseCaseTabs } from "@/components/sections/UseCaseTabs";
import { SdkShowcase } from "@/components/sections/SdkShowcase";

export const metadata: Metadata = {
  title: "DWTor.cloud — Web Data for AI & Intelligence Products",
  description:
    "Structured Open Web, Deep Web, and Dark Web intelligence APIs for cybersecurity, threat triage, AI RAG pipelines, and enterprise monitoring.",
};

const OPEN_WEB_CARDS = [
  {
    name: "Open News API",
    desc: "Normalized real-time global news articles with language, country, and domain metadata.",
    price: "$0.01 / req",
    icon: Newspaper,
    href: "/docs#open-web-apis",
  },
  {
    name: "Blogs & Editorial API",
    desc: "Structured technical blogs, engineering posts, and industry commentary feeds.",
    price: "$0.01 / req",
    icon: FileText,
    href: "/docs#open-web-apis",
  },
  {
    name: "Public Forums API",
    desc: "Clean JSON thread extraction from developer boards, security forums, and communities.",
    price: "$0.01 / req",
    icon: MessageSquare,
    href: "/docs#open-web-apis",
  },
  {
    name: "Historical Web Archive",
    desc: "Multi-year deduplicated archives ready for LLM pre-training, evaluation, and compliance.",
    price: "Custom OEM",
    icon: Archive,
    href: "/contact?interest=Archive+Data",
  },
];

const DARK_WEB_CARDS = [
  {
    name: "Dark Web Monitoring API",
    desc: "Monitor mentions across Tor forums, I2P mirrors, marketplaces, and invite-only Telegram groups.",
    endpoint: "/api/v1/darkweb",
    price: "$0.05 / req",
    icon: ShieldAlert,
    href: "/products/dark-web-api",
  },
  {
    name: "Data Breach Monitoring API",
    desc: "Alert immediately when corporate emails or contractor domains surface in breach compilations.",
    endpoint: "/api/v1/breaches",
    price: "$0.05 / req",
    icon: DatabaseZap,
    href: "/products/dark-web-api#breaches",
  },
  {
    name: "Non-Human Identity (NHI)",
    desc: "Discover exposed AWS keys, GitHub PATs, OAuth tokens, and service secrets in stealer logs.",
    endpoint: "/api/v1/nhi",
    price: "$0.05 / req",
    icon: KeyRound,
    href: "/products/dark-web-api#nhi",
  },
  {
    name: "MFA Bypass / Cookies API",
    desc: "Identify active session cookies extracted by infostealer malware before session replay occurs.",
    endpoint: "/api/v1/cookies",
    price: "$0.05 / req",
    icon: Cookie,
    href: "/products/dark-web-api#cookies",
  },
  {
    name: "Dark Web Answers API",
    desc: "Generate synthesized intelligence briefings with direct underground source citations.",
    endpoint: "/api/v1/darkweb-answers",
    price: "$0.10 / req",
    icon: Sparkles,
    href: "/products/dark-web-api#answers",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Integrating DWTor.cloud Dark Web Monitoring and NHI APIs cut our SOC triage latency from hours to seconds. The JSON schema fits straight into Elastic.",
    author: "Rachel Lindqvist",
    role: "VP of Threat Intelligence, NordicBank Cyber Defense",
  },
  {
    quote:
      "We started with the $5 sandbox credits on a Friday afternoon and had our RAG news enrichment pipeline running in production by Monday.",
    author: "Devon Patel",
    role: "Staff Data Engineer, VectorAI Search",
  },
  {
    quote:
      "MFA Bypass Cookie telemetry from DWTor.cloud prevented two high-impact executive session hijackings in our first quarter of deployment.",
    author: "Carlos Mendoza",
    role: "CISO, FinBank Threat Ops",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#070B14] dwtor-grid-bg text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-violet-500/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400" aria-hidden="true" />
                Open, Deep &amp; Dark Web APIs • $5 Free Sandbox Credits
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
                Web Data for AI &amp; Intelligence Products
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Transform noisy Open Web articles, underground Tor forums, Telegram threat
                channels, and stealer logs into clean, structured JSON via{" "}
                <span className="font-mono text-cyan-300">https://dwtor.cloud/api/v1/</span>.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/register"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-6 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-indigo-400"
                >
                  Start for Free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 px-6 text-sm font-semibold text-white transition hover:border-cyan-500/60 hover:bg-slate-800"
                >
                  Talk to an Expert
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
                <div>
                  <p className="text-xl font-bold text-white sm:text-2xl">23M+</p>
                  <p className="text-xs text-slate-400">Monthly Dark Web Posts</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-cyan-400 sm:text-2xl">4.2M</p>
                  <p className="text-xs text-slate-400">Closed Forum Sources</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-indigo-400 sm:text-2xl">1.5M</p>
                  <p className="text-xs text-slate-400">Hacking Posts / Mo</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroApiPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Open Web APIs Section */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700">
              Open Web Data Pipelines
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Structured Open Web APIs for AI, RAG &amp; Market Intelligence
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Ingest clean, deduplicated articles, blogs, and public forum threads filtered
              by language, country, domain, and boolean query operators.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OPEN_WEB_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-cyan-500/50 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                        {card.price}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-950">{card.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.desc}</p>
                  </div>
                  <Link
                    href={card.href}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:text-cyan-800"
                  >
                    Explore specification
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark Web APIs 5-Card Showcase */}
      <section className="border-y border-slate-800 bg-[#0B1120] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
                Self-Service Cyber Intelligence
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                5 Purpose-Built Dark Web APIs
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Coverage across 23M+ monthly dark web posts, 4.2M closed forums, and 1.5M
                hacking posts — accessible pay-as-you-go with instant token provisioning.
              </p>
            </div>
            <Link
              href="/products/dark-web-api"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-5 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              Deep Dive: Dark Web Suite
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DARK_WEB_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#070B14] p-6 transition hover:border-indigo-500/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-300">
                        {card.price}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-white">{card.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{card.desc}</p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                    <code className="font-mono text-xs text-slate-400">{card.endpoint}</code>
                    <Link
                      href={card.href}
                      className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Threat Intelligence Use Cases */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700">
              Operational Workflows
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Built for Modern Threat Intelligence Teams
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Select a mission profile to inspect how security and fraud teams combine
              DWTor.cloud endpoints.
            </p>
          </div>
          <UseCaseTabs />
        </div>
      </section>

      {/* MCP & SDK Integration Showcase */}
      <section className="border-t border-slate-200 bg-slate-50 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700">
                Developer-First Integration
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                REST APIs &amp; Native MCP Tools in Minutes
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Connect via standard HTTP GET calls, Python/Node SDK patterns, or attach
                DWTor.cloud directly to autonomous AI analysts via Model Context Protocol
                (MCP).
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-600" aria-hidden="true" />
                  Bearer token or <code className="font-mono text-xs">?token=dwt_...</code> auth
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-600" aria-hidden="true" />
                  Atomic per-call credit metering with zero charge on 4xx errors
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-600" aria-hidden="true" />
                  Live interactive API Playground in every developer account
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/docs"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Read API Docs
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
                >
                  View Pricing
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <SdkShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-700">
              Trusted by Security &amp; AI Teams
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Production Intelligence Without Scraper Maintenance
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.author}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <div>
                  <Quote className="h-5 w-5 text-cyan-600" aria-hidden="true" />
                  <blockquote className="mt-3 text-sm leading-relaxed text-slate-700">
                    “{t.quote}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 border-t border-slate-200 pt-4">
                  <div className="text-sm font-bold text-slate-950">{t.author}</div>
                  <div className="text-xs text-slate-600">{t.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bg-[#070B14] py-14 text-white sm:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Start querying Open &amp; Dark Web telemetry in 60 seconds
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Every new developer account receives $5.00 in free API credits, instant{" "}
            <code className="font-mono text-cyan-300">dwt_</code> token access, and full
            access to the live API Playground.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-6 text-sm font-semibold text-slate-950"
            >
              Claim $5 Free Credits
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-6 text-sm font-semibold text-white hover:border-slate-500"
            >
              Talk to an Expert
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
