"use client";

import React, { useState } from "react";
import { ChevronDown, BookOpen } from "lucide-react";

export interface DocNavItem {
  id: string;
  label: string;
}

export function DocsSidebar({ items }: { items: DocNavItem[] }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Collapsible Table of Contents */}
      <div className="mb-6 lg:hidden">
        <button
          type="button"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-cyan-700" aria-hidden="true" />
            Documentation Sections
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        {mobileOpen && (
          <nav
            aria-label="Documentation Sections"
            className="mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
          >
            {items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <nav
          aria-label="Documentation Navigation"
          className="sticky top-24 rounded-2xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            API Reference
          </p>
          <ul className="mt-3 space-y-1">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="flex min-h-[38px] items-center rounded-lg px-3 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-cyan-700"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
