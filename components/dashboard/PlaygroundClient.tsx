"use client";

import React, { useState } from "react";
import { Play, Download, FileSpreadsheet, AlertCircle } from "lucide-react";

const ENDPOINTS = [
  { value: "/api/v1/darkweb", label: "Dark Web Monitoring", cost: "$0.05", mode: "dark" },
  { value: "/api/v1/breaches", label: "Data Breaches", cost: "$0.05", mode: "domain" },
  { value: "/api/v1/nhi", label: "Non-Human Identity (NHI)", cost: "$0.05", mode: "domain" },
  { value: "/api/v1/cookies", label: "MFA Bypass / Cookies", cost: "$0.05", mode: "domain" },
  { value: "/api/v1/darkweb-answers", label: "Dark Web Answers", cost: "$0.10", mode: "answers" },
  { value: "/api/v1/news", label: "Open Web News", cost: "$0.01", mode: "open" },
  { value: "/api/v1/blogs", label: "Open Web Blogs", cost: "$0.01", mode: "open" },
  { value: "/api/v1/forums", label: "Open Web Forums", cost: "$0.01", mode: "open" },
] as const;

interface PlaygroundClientProps {
  apiToken: string;
  initialBalanceUsd: number;
  initialEndpoint?: string;
  initialDomain?: string;
}

export function PlaygroundClient({
  apiToken,
  initialBalanceUsd,
  initialEndpoint,
  initialDomain,
}: PlaygroundClientProps) {
  const validInitial = ENDPOINTS.some((e) => e.value === initialEndpoint)
    ? (initialEndpoint as string)
    : "/api/v1/darkweb";

  const [endpoint, setEndpoint] = useState<string>(validInitial);
  const [q, setQ] = useState<string>(validInitial === "/api/v1/darkweb-answers" ? "acme-corp.example" : "");
  const [domain, setDomain] = useState<string>(initialDomain || "acme-corp.example");
  const [network, setNetwork] = useState<string>("");
  const [severity, setSeverity] = useState<string>("");
  const [size, setSize] = useState<string>("5");

  const [balance, setBalance] = useState<number>(initialBalanceUsd);
  const [loading, setLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeMeta = ENDPOINTS.find((e) => e.value === endpoint) ?? ENDPOINTS[0];

  function buildRelativeUrl(): string {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (activeMeta.mode !== "open" && domain.trim()) {
      params.set("domain", domain.trim());
    }
    if ((activeMeta.mode === "dark" || activeMeta.mode === "answers") && network) {
      params.set("network", network);
    }
    if (activeMeta.mode !== "open" && severity) {
      params.set("severity", severity);
    }
    if (size) params.set("size", size);

    if (endpoint === "/api/v1/darkweb-answers" && !params.get("q")) {
      params.set("q", domain.trim() || "acme-corp.example");
    }

    const qs = params.toString();
    return qs ? `${endpoint}?${qs}` : endpoint;
  }

  async function runQuery(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const relUrl = buildRelativeUrl();
    const started = performance.now();

    try {
      const res = await fetch(relUrl, {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      const elapsed = Math.round(performance.now() - started);
      const data = (await res.json()) as Record<string, unknown>;

      setStatusCode(res.status);
      setLatencyMs(elapsed);
      setResponseJson(data);

      const meta = data.meta as { creditBalanceUsd?: number } | undefined;
      if (typeof meta?.creditBalanceUsd === "number") {
        setBalance(meta.creditBalanceUsd);
      } else if (typeof data.creditBalanceUsd === "number") {
        setBalance(data.creditBalanceUsd);
      }

      if (!res.ok) {
        setError(
          typeof data.message === "string" ? data.message : `Request returned HTTP ${res.status}`
        );
      }
    } catch {
      setError("Network error executing playground query.");
    } finally {
      setLoading(false);
    }
  }

  function downloadJson() {
    if (!responseJson) return;
    const blob = new Blob([JSON.stringify(responseJson, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dwtor-response.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCsv() {
    if (!responseJson) return;
    const rows = Array.isArray(responseJson.records)
      ? (responseJson.records as Array<Record<string, unknown>>)
      : Array.isArray(responseJson.citations)
        ? (responseJson.citations as Array<Record<string, unknown>>)
        : [];
    if (rows.length === 0) return;

    const headers = ["recordId", "title", "domain", "network", "severity", "url", "publishedAt"];
    const escapeCell = (val: unknown) =>
      `"${String(val ?? "").replaceAll('"', '""').replaceAll("\n", " ")}"`;
    const csvLines = [
      headers.join(","),
      ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(",")),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dwtor-records.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const previewUrl = `https://dwtor.cloud${buildRelativeUrl()}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Live API Playground
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Execute authenticated queries against DWTor.cloud MongoDB telemetry feeds.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-2xs">
          <span className="text-slate-500">Credits:</span>
          <span
            data-testid="playground-balance"
            className="font-mono font-bold text-slate-950"
          >
            ${balance.toFixed(2)}
          </span>
        </div>
      </div>

      <form
        onSubmit={runQuery}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="pg-endpoint" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Endpoint
            </label>
            <select
              id="pg-endpoint"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
            >
              {ENDPOINTS.map((ep) => (
                <option key={ep.value} value={ep.value}>
                  {ep.label} ({ep.cost})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pg-query" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Keyword Query (q)
            </label>
            <input
              id="pg-query"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={endpoint === "/api/v1/news" ? "AI infrastructure" : "VPN or acme-corp.example"}
              className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
            />
          </div>

          {activeMeta.mode !== "open" && (
            <div>
              <label htmlFor="pg-domain" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Target Domain
              </label>
              <input
                id="pg-domain"
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="acme-corp.example"
                className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
              />
            </div>
          )}

          {(activeMeta.mode === "dark" || activeMeta.mode === "answers") && (
            <div>
              <label htmlFor="pg-network" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Network
              </label>
              <select
                id="pg-network"
                value={network}
                onChange={(e) => setNetwork(e.target.value)}
                className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
              >
                <option value="">All Networks</option>
                <option value="tor">Tor</option>
                <option value="telegram">Telegram</option>
                <option value="i2p">I2P</option>
              </select>
            </div>
          )}

          {activeMeta.mode !== "open" && (
            <div>
              <label htmlFor="pg-severity" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Severity
              </label>
              <select
                id="pg-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
              >
                <option value="">Any Severity</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="pg-size" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              Page Size
            </label>
            <select
              id="pg-size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
            >
              <option value="5">5 records</option>
              <option value="10">10 records</option>
              <option value="20">20 records</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-slate-950 px-3 py-2 font-mono text-xs text-cyan-300">
            GET {previewUrl}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 text-sm font-semibold text-slate-950 hover:from-cyan-400 hover:to-indigo-400 disabled:opacity-60"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {loading ? "Running..." : `Run Query (${activeMeta.cost})`}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {responseJson && (
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] text-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span
                data-testid="playground-status"
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  statusCode === 200
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-amber-500/20 text-amber-300"
                }`}
              >
                HTTP {statusCode}
              </span>
              {latencyMs !== null && <span className="text-slate-400">{latencyMs} ms</span>}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={downloadJson}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-cyan-500/60"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={downloadCsv}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-cyan-500/60"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                Export CSV
              </button>
            </div>
          </div>

          <div className="max-h-[520px] overflow-auto p-4">
            <pre data-testid="playground-json" className="font-mono text-xs leading-relaxed text-slate-200">
              <code>{JSON.stringify(responseJson, null, 2)}</code>
            </pre>
          </div>
        </section>
      )}
    </div>
  );
}
