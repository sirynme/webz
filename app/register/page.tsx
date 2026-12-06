import React from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { DwtorLogo } from "@/components/ui/DwtorLogo";

export const metadata: Metadata = {
  title: "Start for Free — Create Your DWTor.cloud Account",
  description:
    "Register for a DWTor.cloud developer account and immediately receive $5.00 in free API credits and your personal dwt_ token.",
};

export default function RegisterPage() {
  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="inline-block">
            <DwtorLogo variant="dark" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Start free with $5.00 credits
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Instant <code className="font-mono text-xs">dwt_</code> token provisioning for
            Open Web &amp; Dark Web APIs.
          </p>
        </div>

        <RegisterForm />
      </div>
    </section>
  );
}
