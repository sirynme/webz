import React from "react";
import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { SalesInquiry } from "@/models/SalesInquiry";
import { AdminInquiriesClient, type InquiryRow } from "@/components/admin/AdminInquiriesClient";

export const metadata: Metadata = {
  title: "Admin Inquiries — Enterprise Leads",
  description: "Manage incoming enterprise and OEM sales inquiries.",
};

export default async function AdminInquiriesPage() {
  await connectDB();
  const inquiries = await SalesInquiry.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const initialInquiries: InquiryRow[] = inquiries.map((inq) => ({
    id: inq._id.toString(),
    fullName: inq.fullName,
    workEmail: inq.workEmail,
    company: inq.company,
    productInterest: inq.productInterest,
    message: inq.message,
    status: inq.status,
    createdAt: inq.createdAt.toISOString(),
  }));

  return <AdminInquiriesClient initialInquiries={initialInquiries} />;
}
