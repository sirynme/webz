import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LoginLog } from "@/models/LoginLog";
import { loginSchema } from "@/lib/validators";
import {
  getCookieOptions,
  getRequestClientInfo,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const { ipAddress, userAgent } = getRequestClientInfo(request);
    const rate = checkRateLimit(`login:${ipAddress}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too Many Requests", message: "Too many login attempts. Try again shortly." },
        { status: 429 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          message: parsed.error.issues[0]?.message ?? "Invalid email or password",
        },
        { status: 422 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
    if (!user) {
      await LoginLog.create({
        userId: null,
        email: parsed.data.email,
        role: "user",
        action: "failed_login",
        ipAddress,
        userAgent,
        createdAt: new Date(),
      });
      return NextResponse.json(
        { error: "Unauthorized", message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordValid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!passwordValid) {
      await LoginLog.create({
        userId: user._id,
        email: user.email,
        role: user.role,
        action: "failed_login",
        ipAddress,
        userAgent,
        createdAt: new Date(),
      });
      return NextResponse.json(
        { error: "Unauthorized", message: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.status === "suspended") {
      await LoginLog.create({
        userId: user._id,
        email: user.email,
        role: user.role,
        action: "failed_login",
        ipAddress,
        userAgent,
        createdAt: new Date(),
      });
      return NextResponse.json(
        { error: "Forbidden", message: "Your account has been suspended. Contact contact@dwtor.cloud." },
        { status: 403 }
      );
    }

    const now = new Date();
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          isLoggedIn: true,
          lastLoginAt: now,
          lastLoginIp: ipAddress,
          lastUserAgent: userAgent,
        },
        $inc: { loginCount: 1 },
      },
      { returnDocument: "after" }
    );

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

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        fullName: updatedUser?.fullName ?? user.fullName,
        email: user.email,
        company: user.company,
        role: user.role,
        status: user.status,
        plan: user.plan,
        apiToken: user.apiToken,
        creditBalanceUsd: updatedUser?.creditBalanceUsd ?? user.creditBalanceUsd,
        verifiedDomains: user.verifiedDomains,
        isLoggedIn: true,
        loginCount: updatedUser?.loginCount ?? user.loginCount + 1,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, jwt, getCookieOptions());
    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", message: "Unable to sign in." },
      { status: 500 }
    );
  }
}
