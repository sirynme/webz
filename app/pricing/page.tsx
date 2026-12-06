import React from "react";
import type { Metadata } from "next";
import { PricingClient } from "@/components/sections/PricingClient";
import { FaqAccordion, type FaqItem } from "@/components/ui/FaqAccordion";

export const metadata: Metadata = {
  title: "Pricing & API Credits — Open Web & Dark Web APIs",
  description:
    "Start free with $5.00 sandbox credits, scale with transparent pay-as-you-go per-call API pricing, or license high-volume OEM feeds.",
};

const ENDPOINT_PRICING = [
  {
    endpoint: "/api/v1/news",
    category: "Open Web",
    cost: "$0.01",
    notes: "Global news articles with language, country & date filters",
  },
  {
    endpoint: "/api/v1/blogs",
    category: "Open Web",
    cost: "$0.01",
    notes: "Technical & industry blog posts",
  },
  {
    endpoint: "/api/v1/forums",
    category: "Open Web",
    cost: "$0.01",
    notes: "Public developer & security community discussions",
  },
  {
    endpoint: "/api/v1/darkweb",
    category: "Dark Web",
    cost: "$0.05",
    notes: "Tor, I2P, marketplaces & Telegram threat telemetry",
  },
  {
    endpoint: "/api/v1/breaches",
    category: "Dark Web",
    cost: "$0.05",
    notes: "Domain-scoped credential leaks & stealer compilations",
  },
  {
    endpoint: "/api/v1/nhi",
    category: "Dark Web",
    cost: "$0.05",
    notes: "Non-Human Identity leaked API keys, PATs & service tokens",
  },
  {
    endpoint: "/api/v1/cookies",
    category: "Dark Web",
    cost: "$0.05",
    notes: "MFA bypass & stolen active session cookie alerts",
  },
  {
    endpoint: "/api/v1/darkweb-answers",
    category: "Dark Web AI",
    cost: "$0.10",
    notes: "Synthesized threat answer with direct underground citations",
  },
];

const PRICING_FAQS: FaqItem[] = [
  {
    question: "Do free sandbox credits expire?",
    answer:
      "No. Your $5.00 starter credit balance remains active in your account so you can evaluate Open Web and Dark Web endpoints at your own pace.",
  },
  {
    question: "Am I billed for failed or invalid API requests?",
    answer:
      "Never. DWTor.cloud only deducts credits when an endpoint returns HTTP 200 OK. Unauthorized (401), validation error (422), and credit-limit (429) responses cost $0.00.",
  },
  {
    question: "Can I switch from Free to Pay-As-You-Go without changing my API token?",
    answer:
      "Yes. Your existing dwt_ token and verified domains remain unchanged when you top up credits or upgrade to an enterprise contract.",
  },
  {
    question: "Do you offer volume discounts or flat-rate OEM licensing?",
    answer:
      "Yes. Contact sales@dwtor.cloud or use the Talk to an Expert form for custom annual commitments, multi-tenant MSSP licensing, and raw archive delivery.",
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="bg-[#070B14] dwtor-grid-bg py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Transparent Usage-Based Pricing
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              Start Free, Scale With Predictable API Credits
            </h1>
          </div>

          <div className="mt-10">
            <PricingClient />
          </div>
        </div>
      </section>

      {/* Per-Endpoint Credit Cost Table */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Per-Endpoint Credit Cost Breakdown
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Every HTTP 200 response includes <code className="font-mono text-xs">meta.costUsd</code>{" "}
            and <code className="font-mono text-xs">meta.creditBalanceUsd</code>.
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3.5 sm:px-6">Endpoint</th>
                  <th className="px-4 py-3.5 sm:px-6">Category</th>
                  <th className="px-4 py-3.5 sm:px-6">Cost / 200 Req</th>
                  <th className="px-4 py-3.5 sm:px-6">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {ENDPOINT_PRICING.map((row) => (
                  <tr key={row.endpoint} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-950 sm:px-6">
                      {row.endpoint}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 sm:px-6">
                      <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {row.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold text-cyan-700 sm:px-6">
                      {row.cost}
                    </td>
                    <td className="min-w-[220px] px-4 py-3.5 text-slate-600 sm:px-6">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-slate-50 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Pricing &amp; Billing FAQ
          </h2>
          <div className="mt-6">
            <FaqAccordion items={PRICING_FAQS} />
          </div>
        </div>
      </section>
    </>
  );
}
