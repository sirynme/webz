import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LoginLog } from "@/models/LoginLog";
import {
  getCookieOptions,
  getRequestClientInfo,
  getSessionFromCookies,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getSessionFromCookies();
    const { ipAddress, userAgent } = getRequestClientInfo(request);

    if (session) {
      await connectDB();
      const now = new Date();
      const user = await User.findByIdAndUpdate(
        session.userId,
        {
          $set: {
            isLoggedIn: false,
            lastLogoutAt: now,
          },
        },
        { returnDocument: "after" }
      ).select("_id email role");

      if (user) {
        await LoginLog.create({
          userId: user._id,
          email: user.email,
          role: user.role,
          action: "logout",
          ipAddress,
          userAgent,
          createdAt: now,
        });
      }
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      ...getCookieOptions(),
      maxAge: 0,
    });
    return response;
  } catch (err) {
    console.error("Logout error:", err);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      ...getCookieOptions(),
      maxAge: 0,
    });
    return response;
  }
}
