"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Users, ScrollText, Inbox, Terminal } from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/logs", label: "Login Logs", icon: ScrollText },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <div className="border-b border-slate-800 bg-[#0B1120] text-slate-200">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 rounded-md border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-300">
            ADMIN CONSOLE
          </span>
          <nav aria-label="Admin Navigation" className="flex flex-wrap gap-1.5">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition ${
                    active
                      ? "bg-cyan-500 text-slate-950"
                      : "border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-500/50 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-cyan-500/50"
        >
          <Terminal className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
          Developer Console
        </Link>
      </div>
    </div>
  );
}
