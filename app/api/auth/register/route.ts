import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LoginLog } from "@/models/LoginLog";
import { registerSchema } from "@/lib/validators";
import {
  generateApiToken,
  getCookieOptions,
  getRequestClientInfo,
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const { ipAddress, userAgent } = getRequestClientInfo(request);
    const rate = checkRateLimit(`register:${ipAddress}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too Many Requests", message: "Please slow down registration attempts." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          message: parsed.error.issues[0]?.message ?? "Invalid registration details",
          issues: parsed.error.issues,
        },
        { status: 422 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: parsed.data.email }).select("_id").lean();
    if (existing) {
      return NextResponse.json(
        { error: "Conflict", message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const apiToken = generateApiToken();
    const now = new Date();

    const user = await User.create({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      passwordHash,
      company: parsed.data.company,
      role: "user",
      status: "active",
      plan: "free",
      apiToken,
      creditBalanceUsd: 5.0,
      verifiedDomains: [],
      isLoggedIn: true,
      lastLoginAt: now,
      lastLogoutAt: null,
      loginCount: 1,
      lastLoginIp: ipAddress,
      lastUserAgent: userAgent,
    });

    await LoginLog.create({
      userId: user._id,
      email: user.email,
      role: user.role,
      action: "login",
      ipAddress,
      userAgent,
      createdAt: now,
    });

    const jwt = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    const response = NextResponse.json(
      {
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
          loginCount: user.loginCount,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, jwt, getCookieOptions());
    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Unable to create account." },
      { status: 500 }
    );
  }
}
