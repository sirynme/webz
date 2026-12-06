import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { SalesInquiry } from "@/models/SalesInquiry";
import { contactInquirySchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRequestClientInfo } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { ipAddress } = getRequestClientInfo(request);
    const rate = checkRateLimit(`contact:${ipAddress}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too Many Requests", message: "Please wait before submitting another inquiry." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          message: parsed.error.issues[0]?.message ?? "Invalid inquiry fields",
          issues: parsed.error.issues,
        },
        { status: 422 }
      );
    }

    await connectDB();
    const inquiry = await SalesInquiry.create({
      fullName: parsed.data.fullName,
      workEmail: parsed.data.workEmail,
      company: parsed.data.company,
      productInterest: parsed.data.productInterest,
      message: parsed.data.message,
      status: "new",
      createdAt: new Date(),
    });

    return NextResponse.json(
      {
        inquiry: {
          id: inquiry._id.toString(),
          fullName: inquiry.fullName,
          workEmail: inquiry.workEmail,
          company: inquiry.company,
          productInterest: inquiry.productInterest,
          status: inquiry.status,
          createdAt: inquiry.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Contact sales error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Unable to submit inquiry." },
      { status: 500 }
    );
  }
}
