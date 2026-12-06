import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AdminUsersClient, type AdminUserRow } from "@/components/admin/AdminUsersClient";

export const metadata: Metadata = {
  title: "Admin Users — Manage Accounts & Sessions",
  description: "Inspect registered and currently logged-in users, credit balances, and login history.",
};

export default async function AdminUsersPage() {
  await connectDB();
  const users = await User.find()
    .sort({ isLoggedIn: -1, lastLoginAt: -1, createdAt: -1 })
    .limit(50)
    .select(
      "fullName email company role status plan creditBalanceUsd isLoggedIn lastLoginAt loginCount lastLoginIp"
    )
    .lean();

  const initialUsers: AdminUserRow[] = users.map((u) => ({
    id: u._id.toString(),
    fullName: u.fullName,
    email: u.email,
    company: u.company,
    role: u.role,
    status: u.status,
    plan: u.plan,
    creditBalanceUsd: u.creditBalanceUsd,
    isLoggedIn: u.isLoggedIn,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    loginCount: u.loginCount,
    lastLoginIp: u.lastLoginIp,
  }));

  return <AdminUsersClient initialUsers={initialUsers} />;
}
