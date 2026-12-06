import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ShieldCheck, Globe } from "lucide-react";
import { ContactForm } from "@/components/sections/ContactForm";

export const metadata: Metadata = {
  title: "Contact Sales — Talk to a Threat Data Expert",
  description:
    "Connect with DWTor.cloud Enterprise Sales for OEM licensing, Archive Data, high-volume Dark Web monitoring, and custom SLAs.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ interest?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <section className="bg-[#070B14] dwtor-grid-bg py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Enterprise &amp; OEM Advisory
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              Talk to a DWTor.cloud Data Expert
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Discuss high-volume Open Web feeds, custom Dark Web monitoring quotas,
              historical Archive Data, or OEM redistribution licensing.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ContactForm initialInterest={params.interest} />
            </div>

            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-950">Direct Channels</h2>
                <div className="mt-4 space-y-4 text-sm text-slate-700">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-slate-950">Enterprise Sales</p>
                      <a href="mailto:sales@dwtor.cloud" className="text-cyan-700 hover:underline">
                        sales@dwtor.cloud
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-slate-950">General Support</p>
                      <a href="mailto:contact@dwtor.cloud" className="text-cyan-700 hover:underline">
                        contact@dwtor.cloud
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-slate-950">Security &amp; Compliance</p>
                      <p className="text-slate-600">
                        Redacted payload options, strict RBAC, and dedicated MCP connectors.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-6 text-white">
                <h2 className="text-base font-bold">Need Instant Sandbox Access?</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Every self-service account starts with $5.00 in free credits and live
                  access to all 8 REST APIs.
                </p>
                <Link
                  href="/register"
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-cyan-500 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  Start for Free
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
