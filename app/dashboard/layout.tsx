import React from "react";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { getAuthenticatedUserOrRedirect } from "@/lib/server-session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUserOrRedirect({ loginNext: "/dashboard" });

  return (
    <div className="min-h-[80vh] bg-slate-50">
      <DashboardNav isAdmin={user.role === "admin"} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
