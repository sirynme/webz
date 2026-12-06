"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";

export interface InquiryRow {
  id: string;
  fullName: string;
  workEmail: string;
  company: string;
  productInterest: string;
  message: string;
  status: "new" | "contacted";
  createdAt: string;
}

export function AdminInquiriesClient({
  initialInquiries,
}: {
  initialInquiries: InquiryRow[];
}) {
  const [inquiries, setInquiries] = useState<InquiryRow[]>(initialInquiries);

  async function toggleStatus(inq: InquiryRow) {
    const nextStatus = inq.status === "new" ? "contacted" : "new";
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id: inq.id, status: nextStatus }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((item) => (item.id === inq.id ? { ...item, status: nextStatus } : item))
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Enterprise Sales Inquiries
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review and track incoming enterprise &amp; OEM requests submitted via{" "}
          <code className="font-mono text-xs">/contact</code>.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No enterprise inquiries submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <article
              key={inq.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-950">
                      {inq.fullName} — {inq.company}
                    </h2>
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                      {inq.productInterest}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        inq.status === "new"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {inq.status === "new" ? (
                        <Clock className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      {inq.status}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-cyan-800">{inq.workEmail}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    {new Date(inq.createdAt).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleStatus(inq)}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    Mark as {inq.status === "new" ? "Contacted" : "New"}
                  </button>
                </div>
              </div>

              <p className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                {inq.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
