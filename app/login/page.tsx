import React from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { DwtorLogo } from "@/components/ui/DwtorLogo";

export const metadata: Metadata = {
  title: "Sign In — DWTor.cloud Console",
  description: "Sign in to your DWTor.cloud Developer Console or Admin Dashboard.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="inline-block">
            <DwtorLogo variant="dark" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Sign in to your console
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Access your <code className="font-mono text-xs">dwt_</code> API token, live
            playground, and telemetry logs.
          </p>
        </div>

        <LoginForm nextPath={params.next} />
      </div>
    </section>
  );
}
