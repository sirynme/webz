import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { requireAdminSession } from "@/lib/api-auth";
import { adminUpdateInquirySchema } from "@/lib/validators";
import { SalesInquiry } from "@/models/SalesInquiry";

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status");
  const filter: Record<string, unknown> = {};
  if (statusParam === "new" || statusParam === "contacted") {
    filter.status = statusParam;
  }

  const inquiries = await SalesInquiry.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    inquiries: inquiries.map((inq) => ({
      id: inq._id.toString(),
      fullName: inq.fullName,
      workEmail: inq.workEmail,
      company: inq.company,
      productInterest: inq.productInterest,
      message: inq.message,
      status: inq.status,
      createdAt: inq.createdAt,
    })),
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const body: unknown = await request.json().catch(() => null);
  const parsed = adminUpdateInquirySchema.safeParse(body);
  if (!parsed.success || !Types.ObjectId.isValid(parsed.data.id)) {
    return NextResponse.json(
      { error: "Validation Error", message: "Invalid inquiry update payload" },
      { status: 422 }
    );
  }

  const updated = await SalesInquiry.findByIdAndUpdate(
    parsed.data.id,
    { $set: { status: parsed.data.status } },
    { returnDocument: "after" }
  ).lean();

  if (!updated) {
    return NextResponse.json(
      { error: "Not Found", message: "Inquiry not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    inquiry: {
      id: updated._id.toString(),
      status: updated.status,
    },
  });
}
