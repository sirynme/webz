import React from "react";
import type { Metadata } from "next";
import { getAdminOverviewData } from "@/lib/admin-data";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";

export const metadata: Metadata = {
  title: "Admin Dashboard — Platform Telemetry",
  description: "Monitor registered users, active sessions, login logs, and API consumption.",
};

export default async function AdminOverviewPage() {
  const data = await getAdminOverviewData();

  return (
    <AdminOverviewClient
      kpis={data.kpis}
      chartSeries={data.chartSeries}
      recentLogins={data.recentLogins}
    />
  );
}
