import React from "react";
import type { Metadata } from "next";
import { getAuthenticatedUserOrRedirect } from "@/lib/server-session";
import { PlaygroundClient } from "@/components/dashboard/PlaygroundClient";

export const metadata: Metadata = {
  title: "API Playground — Test DWTor.cloud Endpoints Live",
  description: "Run live queries against DWTor.cloud Open Web and Dark Web intelligence feeds.",
};

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ endpoint?: string; domain?: string }>;
}) {
  const [user, params] = await Promise.all([
    getAuthenticatedUserOrRedirect({ loginNext: "/dashboard/playground" }),
    searchParams,
  ]);

  return (
    <PlaygroundClient
      apiToken={user.apiToken}
      initialBalanceUsd={user.creditBalanceUsd}
      initialEndpoint={params.endpoint}
      initialDomain={params.domain}
    />
  );
}
