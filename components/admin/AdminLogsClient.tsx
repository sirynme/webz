"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Search } from "lucide-react";

export interface GlobalLoginLogRow {
  id: string;
  email: string;
  role: "user" | "admin";
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export function AdminLogsClient({
  initialLogs,
}: {
  initialLogs: GlobalLoginLogRow[];
}) {
  const [logs, setLogs] = useState<GlobalLoginLogRow[]>(initialLogs);
  const [action, setAction] = useState("");
  const [search, setSearch] = useState("");

  const refresh = useCallback(async () => {
    const params = new URLSearchParams();
    if (action) params.set("action", action);
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/admin/logs?${params.toString()}`, {
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs || []);
    }
  }, [action, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refresh();
    }, 200);
    return () => clearTimeout(timer);
  }, [refresh]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Authentication Audit Logs
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Global real-time feed of all login, logout, and failed login events.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="logs-search" className="block text-xs font-semibold text-slate-600">
            Filter by Email, IP, or User-Agent
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="logs-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="admin@dwtor.cloud or IP..."
              className="block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="logs-action" className="block text-xs font-semibold text-slate-600">
            Event Type
          </label>
          <select
            id="logs-action"
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="mt-1 block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            <option value="">All Events</option>
            <option value="login">login</option>
            <option value="logout">logout</option>
            <option value="failed_login">failed_login</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Action</th>
              <th className="px-4 py-3.5">Email</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">IP Address</th>
              <th className="px-4 py-3.5">User-Agent</th>
              <th className="px-4 py-3.5">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                      log.action === "login"
                        ? "bg-emerald-50 text-emerald-700"
                        : log.action === "failed_login"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                  {log.email}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                  {log.role}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-700">
                  {log.ipAddress || "—"}
                </td>
                <td className="max-w-[240px] truncate px-4 py-3 text-xs text-slate-600">
                  {log.userAgent || "—"}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
