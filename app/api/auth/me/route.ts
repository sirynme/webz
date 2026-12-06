import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getSessionFromCookies } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized", message: "Not authenticated" },
        { status: 401 }
      );
    }

    await connectDB();
    const user = await User.findById(session.userId)
      .select(
        "fullName email company role status plan apiToken creditBalanceUsd verifiedDomains isLoggedIn lastLoginAt lastLogoutAt loginCount createdAt"
      )
      .lean();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized", message: "User not found" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        company: user.company,
        role: user.role,
        status: user.status,
        plan: user.plan,
        apiToken: user.apiToken,
        creditBalanceUsd: user.creditBalanceUsd,
        verifiedDomains: user.verifiedDomains,
        isLoggedIn: user.isLoggedIn,
        lastLoginAt: user.lastLoginAt,
        lastLogoutAt: user.lastLogoutAt,
        loginCount: user.loginCount,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Unable to load profile" },
      { status: 500 }
    );
  }
}
