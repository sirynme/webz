import React from "react";
import type { Metadata } from "next";
import { getAuthenticatedUserOrRedirect } from "@/lib/server-session";
import { DomainsClient } from "@/components/dashboard/DomainsClient";

export const metadata: Metadata = {
  title: "Verified Domains — DWTor.cloud Console",
  description: "Manage corporate domains scoped for breach, NHI, and session cookie monitoring.",
};

export default async function DomainsPage() {
  const user = await getAuthenticatedUserOrRedirect({ loginNext: "/dashboard/domains" });

  return <DomainsClient initialDomains={user.verifiedDomains} />;
}
