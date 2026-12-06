import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[#070B14] px-4 py-16 text-white">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
          HTTP 404 • Route Not Indexed
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Endpoint or page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          The DWTor.cloud resource you requested does not exist or has been relocated.
          Return to the platform overview or inspect our REST API documentation.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-5 text-sm font-semibold text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/docs"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-5 text-sm font-semibold text-slate-100 hover:border-slate-500"
          >
            Read API Docs
          </Link>
        </div>
      </div>
    </section>
  );
}
