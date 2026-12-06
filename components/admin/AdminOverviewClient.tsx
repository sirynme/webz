"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Users, UserCheck, LogIn, Activity, CreditCard, Inbox, ArrowRight } from "lucide-react";
import type { AdminChartPoint } from "@/components/admin/AdminTrafficChart";

const AdminTrafficChart = dynamic(
  () => import("@/components/admin/AdminTrafficChart").then((m) => m.AdminTrafficChart),
  {
    ssr: false,
    loading: () => <div className="h-72 w-full animate-pulse rounded-xl bg-slate-100" />,
  }
);

export interface RecentLoginItem {
  id: string;
  email: string;
  role: string;
  action: "login" | "logout" | "failed_login";
  ipAddress: string;
  createdAt: string;
}

interface AdminOverviewProps {
  kpis: {
    totalUsers: number;
    loggedInUsers: number;
    logins24h: number;
    totalApiCalls: number;
    totalCreditRevenueUsd: number;
    activeCreditsUsd: number;
    openInquiries: number;
  };
  chartSeries: AdminChartPoint[];
  recentLogins: RecentLoginItem[];
}

export function AdminOverviewClient({
  kpis,
  chartSeries,
  recentLogins,
}: AdminOverviewProps) {
  const cards = [
    {
      label: "Total Users",
      value: kpis.totalUsers.toLocaleString(),
      sub: "Registered accounts",
      icon: Users,
      accent: "text-slate-900",
    },
    {
      label: "Currently Logged In",
      value: kpis.loggedInUsers.toLocaleString(),
      sub: "Live active sessions",
      icon: UserCheck,
      accent: "text-emerald-700",
    },
    {
      label: "24h Logins",
      value: kpis.logins24h.toLocaleString(),
      sub: "Successful sign-ins",
      icon: LogIn,
      accent: "text-cyan-700",
    },
    {
      label: "Total API Calls",
      value: kpis.totalApiCalls.toLocaleString(),
      sub: `$${kpis.totalCreditRevenueUsd.toFixed(2)} metered usage`,
      icon: Activity,
      accent: "text-indigo-700",
    },
    {
      label: "Active Credits Pool",
      value: `$${kpis.activeCreditsUsd.toFixed(2)}`,
      sub: "Remaining user balances",
      icon: CreditCard,
      accent: "text-slate-900",
    },
    {
      label: "Open Inquiries",
      value: kpis.openInquiries.toLocaleString(),
      sub: "Awaiting sales reply",
      icon: Inbox,
      accent: "text-amber-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Platform Telemetry &amp; User Monitoring
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time visibility across registered accounts, active sessions, audit logs,
            and API consumption.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/users"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Manage Users
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/admin/logs"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Full Audit Logs
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <article
              key={c.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {c.label}
                </p>
                <Icon className={`h-5 w-5 ${c.accent}`} aria-hidden="true" />
              </div>
              <p className={`mt-3 text-3xl font-bold tracking-tight ${c.accent}`}>
                {c.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
            </article>
          );
        })}
      </div>

      {/* 7-Day Logins & API Traffic Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-950">
            7-Day Logins &amp; API Traffic
          </h2>
          <p className="text-xs text-slate-500">
            Daily authentication events and metered `/api/v1/*` requests
          </p>
        </div>
        <AdminTrafficChart data={chartSeries} />
      </section>

      {/* Recent Login Feed */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">Recent Authentication Feed</h2>
          <Link href="/admin/logs" className="text-xs font-semibold text-cyan-700 hover:underline">
            View all logs
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {recentLogins.map((log) => (
                <tr key={log.id}>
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
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                    {log.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                    {log.role}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                    {log.ipAddress || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
