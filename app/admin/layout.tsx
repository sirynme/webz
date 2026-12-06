import React from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAuthenticatedUserOrRedirect } from "@/lib/server-session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await getAuthenticatedUserOrRedirect({
    requireAdmin: true,
    loginNext: "/admin",
  });

  return (
    <div className="min-h-[82vh] bg-slate-50">
      <AdminNav />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
