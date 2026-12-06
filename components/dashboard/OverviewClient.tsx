"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  RefreshCw,
  CreditCard,
  Plus,
  Terminal,
  Globe,
} from "lucide-react";
import type { UsageDayPoint } from "@/components/dashboard/UsageChart";

const UsageChart = dynamic(
  () => import("@/components/dashboard/UsageChart").then((m) => m.UsageChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-xl bg-slate-100" />
    ),
  }
);

export interface RecentApiLogItem {
  endpoint: string;
  query: string;
  costUsd: number;
  statusCode: number;
  responseTimeMs: number;
  createdAt: string;
}

interface OverviewClientProps {
  fullName: string;
  email: string;
  plan: string;
  initialToken: string;
  initialBalanceUsd: number;
  verifiedDomainsCount: number;
  dailySeries: UsageDayPoint[];
  recentLogs: RecentApiLogItem[];
}

export function OverviewClient({
  fullName,
  email,
  plan,
  initialToken,
  initialBalanceUsd,
  verifiedDomainsCount,
  dailySeries,
  recentLogs,
}: OverviewClientProps) {
  const [apiToken, setApiToken] = useState(initialToken);
  const [showToken, setShowToken] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const [balance, setBalance] = useState(initialBalanceUsd);
  const [currentPlan, setCurrentPlan] = useState(plan);
  const [toppingUp, setToppingUp] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const maskedToken = `${apiToken.slice(0, 10)}${"•".repeat(16)}${apiToken.slice(-4)}`;

  function handleCopy() {
    navigator.clipboard?.writeText(apiToken).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleRegenerate() {
    setRegenerating(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/user/token", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok && data.apiToken) {
        setApiToken(data.apiToken);
        setShowToken(true);
        setStatusMessage("API token regenerated. Update your active collectors.");
      }
    } finally {
      setRegenerating(false);
    }
  }

  async function handleTopUp(amountUsd: 10 | 25 | 50) {
    setToppingUp(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/user/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ amountUsd }),
      });
      const data = await res.json();
      if (res.ok && typeof data.creditBalanceUsd === "number") {
        setBalance(data.creditBalanceUsd);
        if (data.plan) setCurrentPlan(data.plan);
        setStatusMessage(`Added $${amountUsd.toFixed(2)} sandbox/PAYG credits.`);
      }
    } finally {
      setToppingUp(false);
    }
  }

  const meterPercent = Math.min(100, Math.max(4, Math.round((balance / 25) * 100)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Developer Console
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-semibold text-slate-900">{fullName}</span> (
            {email})
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/playground"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 text-sm font-semibold text-slate-950"
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
            Open API Playground
          </Link>
          <Link
            href="/dashboard/domains"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Globe className="h-4 w-4 text-cyan-700" aria-hidden="true" />
            Domains ({verifiedDomainsCount})
          </Link>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-medium text-cyan-900"
        >
          {statusMessage}
        </div>
      )}

      {/* Token + Credits Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* API Token Card */}
        <section className="rounded-2xl border border-slate-800 bg-[#0B1120] p-6 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Key className="h-5 w-5 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base font-bold">API Authentication Token</h2>
            </div>
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-300">
              Bearer / ?token=
            </span>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Use this token against <code className="font-mono text-slate-200">https://dwtor.cloud/api/v1/</code>
          </p>

          <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-[#070B14] px-3.5 py-3">
            <code
              data-testid="api-token-value"
              className="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-cyan-300 sm:text-sm"
            >
              {showToken ? apiToken : maskedToken}
            </code>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setShowToken((p) => !p)}
                aria-label={showToken ? "Hide API token" : "Reveal API token"}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/60"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy API token"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/60"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRegenerate}
              disabled={regenerating}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs font-semibold text-slate-200 hover:border-cyan-500/60 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {regenerating ? "Regenerating..." : "Regenerate Token"}
            </button>
            <span className="text-xs text-slate-400">
              Never commit tokens to public repositories
            </span>
          </div>
        </section>

        {/* Credit Balance Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CreditCard className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-950">Credit Balance &amp; Plan</h2>
            </div>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold uppercase text-indigo-800">
              {currentPlan}
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <span
              data-testid="credit-balance-value"
              className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl"
            >
              ${balance.toFixed(2)}
            </span>
            <span className="text-sm text-slate-500">USD available</span>
          </div>

          <div className="mt-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all"
                style={{ width: `${meterPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Open Web: $0.01/req • Dark Web / Breaches / NHI / Cookies: $0.05/req • Answers:
              $0.10/req
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Simulate Top-Up:</span>
            {([10, 25, 50] as const).map((amt) => (
              <button
                key={amt}
                type="button"
                disabled={toppingUp}
                onClick={() => handleTopUp(amt)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-900 hover:border-cyan-600 hover:bg-cyan-50 disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />${amt}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* 7-Day Usage Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-950">7-Day API Request Volume</h2>
            <p className="text-xs text-slate-500">
              Live request telemetry across all `/api/v1/*` feeds
            </p>
          </div>
        </div>
        <UsageChart data={dailySeries} />
      </section>

      {/* Recent Usage Logs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-950">Recent API Calls</h2>
        {recentLogs.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No API calls recorded yet. Try running a live query in the{" "}
            <Link href="/dashboard/playground" className="font-semibold text-cyan-700 underline">
              API Playground
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Endpoint</th>
                  <th className="px-4 py-3">Query</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Cost</th>
                  <th className="px-4 py-3">Latency</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {recentLogs.map((log, i) => (
                  <tr key={`${log.createdAt}-${i}`}>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {log.endpoint}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 font-mono text-xs text-slate-600">
                      {log.query || "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold ${
                          log.statusCode === 200
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-900">
                      ${log.costUsd.toFixed(2)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                      {log.responseTimeMs} ms
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
