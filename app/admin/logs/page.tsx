import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { LoginLog } from "@/models/LoginLog";
import { AdminLogsClient, type GlobalLoginLogRow } from "@/components/admin/AdminLogsClient";

export const metadata: Metadata = {
  title: "Admin Login Logs — Security Audit Trail",
  description: "Filterable audit log of login, logout, and failed login events.",
};

export default async function AdminLogsPage() {
  await connectDB();
  const logs = await LoginLog.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .select("email role action ipAddress userAgent createdAt")
    .lean();

  const initialLogs: GlobalLoginLogRow[] = logs.map((l) => ({
    id: l._id.toString(),
    email: l.email,
    role: l.role,
    action: l.action,
    ipAddress: l.ipAddress,
    userAgent: l.userAgent,
    createdAt: l.createdAt.toISOString(),
  }));

  return <AdminLogsClient initialLogs={initialLogs} />;
}
