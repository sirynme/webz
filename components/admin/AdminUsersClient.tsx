"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  History,
  DollarSign,
  Ban,
  CheckCircle2,
  LogOut,
  X,
} from "lucide-react";

export interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  company: string;
  role: "user" | "admin";
  status: "active" | "suspended";
  plan: "free" | "payg" | "enterprise";
  creditBalanceUsd: number;
  isLoggedIn: boolean;
  lastLoginAt: string | null;
  loginCount: number;
  lastLoginIp: string;
}

interface UserHistoryLog {
  id: string;
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export function AdminUsersClient({
  initialUsers,
}: {
  initialUsers: AdminUserRow[];
}) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [isLoggedInFilter, setIsLoggedInFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const [historyUser, setHistoryUser] = useState<AdminUserRow | null>(null);
  const [historyLogs, setHistoryLogs] = useState<UserHistoryLog[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (isLoggedInFilter) params.set("isLoggedIn", isLoggedInFilter);
      if (roleFilter) params.set("role", roleFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (planFilter) params.set("plan", planFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, isLoggedInFilter, roleFilter, statusFilter, planFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setHistoryUser(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  async function patchUser(
    id: string,
    payload: { status?: "active" | "suspended"; addCreditsUsd?: number; forceLogout?: boolean }
  ) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchUsers();
    }
  }

  async function openHistoryModal(user: AdminUserRow) {
    setHistoryUser(user);
    setHistoryLoading(true);
    setHistoryLogs([]);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/logs`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setHistoryLogs(data.logs || []);
      }
    } finally {
      setHistoryLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Registered &amp; Active Users
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Monitor live login status, IP addresses, API credits, and full authentication history.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="admin-user-search" className="block text-xs font-semibold text-slate-600">
            Search Email / Name / IP
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="admin-user-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-session" className="block text-xs font-semibold text-slate-600">
            Session
          </label>
          <select
            id="filter-session"
            value={isLoggedInFilter}
            onChange={(e) => setIsLoggedInFilter(e.target.value)}
            className="mt-1 block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            <option value="">All Sessions</option>
            <option value="true">Logged In</option>
            <option value="false">Offline</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-role" className="block text-xs font-semibold text-slate-600">
            Role
          </label>
          <select
            id="filter-role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="mt-1 block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className="block text-xs font-semibold text-slate-600">
            Status
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mt-1 block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-plan" className="block text-xs font-semibold text-slate-600">
            Plan
          </label>
          <select
            id="filter-plan"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="mt-1 block min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            <option value="">All Plans</option>
            <option value="free">Free</option>
            <option value="payg">PAYG</option>
            <option value="enterprise">Enterprise</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3.5">Session</th>
              <th className="px-4 py-3.5">User</th>
              <th className="px-4 py-3.5">Role / Plan</th>
              <th className="px-4 py-3.5">Credits</th>
              <th className="px-4 py-3.5">Logins</th>
              <th className="px-4 py-3.5">Last Login &amp; IP</th>
              <th className="px-4 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      u.isLoggedIn
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        u.isLoggedIn ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {u.isLoggedIn ? "Logged In" : "Offline"}
                  </span>
                  {u.status === "suspended" && (
                    <span className="ml-1.5 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                      Suspended
                    </span>
                  )}
                </td>

                <td className="min-w-[180px] px-4 py-3.5">
                  <div className="font-semibold text-slate-950">{u.fullName}</div>
                  <div className="font-mono text-xs text-slate-600">{u.email}</div>
                  {u.company && <div className="text-xs text-slate-500">{u.company}</div>}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                    {u.role}
                  </span>
                  <span className="ml-1.5 rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-700">
                    {u.plan}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-slate-900">
                  ${u.creditBalanceUsd.toFixed(2)}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-slate-700">
                  {u.loginCount}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                  <div>
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never"}
                  </div>
                  <div className="font-mono text-slate-500">{u.lastLoginIp || "—"}</div>
                </td>

                <td className="px-3 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openHistoryModal(u)}
                      aria-label={`View login history for ${u.email}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                      Logs
                    </button>

                    <button
                      type="button"
                      onClick={() => patchUser(u.id, { addCreditsUsd: 25 })}
                      aria-label={`Add $25 credits to ${u.email}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 text-xs font-semibold text-cyan-800 hover:bg-cyan-100"
                    >
                      <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                      +25
                    </button>

                    {u.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() =>
                          patchUser(u.id, {
                            status: u.status === "active" ? "suspended" : "active",
                          })
                        }
                        aria-label={`${u.status === "active" ? "Suspend" : "Activate"} ${u.email}`}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold ${
                          u.status === "active"
                            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {u.status === "active" ? (
                          <>
                            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                            Suspend
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Activate
                          </>
                        )}
                      </button>
                    )}

                    {u.isLoggedIn && (
                      <button
                        type="button"
                        onClick={() => patchUser(u.id, { forceLogout: true })}
                        aria-label={`Force logout ${u.email}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        Logout
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && (
          <div className="border-t border-slate-200 px-4 py-2 text-xs text-slate-500">
            Refreshing user telemetry...
          </div>
        )}
      </div>

      {/* User Login History Modal */}
      {historyUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Login History for ${historyUser.email}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-slate-950">
                  Login Audit History
                </h2>
                <p className="font-mono text-xs text-slate-600">{historyUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryUser(null)}
                aria-label="Close login history modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-auto p-5">
              {historyLoading ? (
                <p className="text-sm text-slate-500">Loading audit events...</p>
              ) : historyLogs.length === 0 ? (
                <p className="text-sm text-slate-500">No login events recorded for this user.</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50 font-semibold text-slate-600">
                      <tr>
                        <th className="px-3.5 py-2.5">Action</th>
                        <th className="px-3.5 py-2.5">IP</th>
                        <th className="px-3.5 py-2.5">User-Agent</th>
                        <th className="px-3.5 py-2.5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {historyLogs.map((l) => (
                        <tr key={l.id}>
                          <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold">
                            {l.action}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 font-mono">
                            {l.ipAddress}
                          </td>
                          <td className="max-w-[220px] truncate px-3.5 py-2.5 text-slate-600">
                            {l.userAgent}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-slate-500">
                            {new Date(l.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
