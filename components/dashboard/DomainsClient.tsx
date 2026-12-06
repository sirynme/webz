"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Globe, Plus, Trash2, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

export function DomainsClient({ initialDomains }: { initialDomains: string[] }) {
  const [domains, setDomains] = useState<string[]>(initialDomains);
  const [newDomain, setNewDomain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch("/api/user/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ domain: newDomain }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || "Unable to add domain.");
        return;
      }
      setDomains(data.verifiedDomains || []);
      setNewDomain("");
      setMessage("Domain added to your verified monitoring watchlist.");
    } catch {
      setError("Network error adding domain.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(domain: string) {
    setError(null);
    setMessage(null);
    const res = await fetch("/api/user/domains", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ domain }),
    });
    const data = await res.json();
    if (res.ok) {
      setDomains(data.verifiedDomains || []);
      setMessage(`Removed ${domain}.`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Verified Corporate Domains
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add domains to scope Breach Monitoring, Non-Human Identity (NHI), and MFA
          Bypass Cookie scans.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="domain-input" className="block text-sm font-semibold text-slate-900">
            Add Domain
          </label>
          <input
            id="domain-input"
            type="text"
            required
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value)}
            placeholder="acme-corp.example"
            className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {loading ? "Adding..." : "Verify & Add Domain"}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-bold text-slate-950">
          Monitored Domains ({domains.length})
        </h2>

        {domains.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No domains verified yet. Try adding <code className="font-mono text-xs">acme-corp.example</code>.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-200">
            {domains.map((dom) => (
              <li
                key={dom}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-cyan-700" aria-hidden="true" />
                  <span className="font-mono text-sm font-semibold text-slate-900">{dom}</span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Verified
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/playground?endpoint=/api/v1/darkweb&domain=${encodeURIComponent(dom)}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Scan in Playground
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(dom)}
                    aria-label={`Remove ${dom}`}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
