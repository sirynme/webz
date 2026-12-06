import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { seedDatabase } from "@/scripts/seed";
import { resetMongooseCache } from "@/lib/mongodb";
import { User } from "@/models/User";
import { LoginLog } from "@/models/LoginLog";
import { ApiUsageLog } from "@/models/ApiUsageLog";
import { SalesInquiry } from "@/models/SalesInquiry";
import { escapeRegex } from "@/lib/query-parser";
import { POST as registerPost } from "@/app/api/auth/register/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { GET as newsGet } from "@/app/api/v1/news/route";
import { GET as darkwebGet } from "@/app/api/v1/darkweb/route";
import { GET as darkwebAnswersGet } from "@/app/api/v1/darkweb-answers/route";
import { GET as nhiGet } from "@/app/api/v1/nhi/route";
import { GET as cookiesGet } from "@/app/api/v1/cookies/route";
import { GET as adminUsersGet } from "@/app/api/admin/users/route";
import { POST as contactPost } from "@/app/api/contact/route";

const TEST_JWT_SECRET = "dwtor_test_secret_key_for_vitest_suite_123456";
let mongod: MongoMemoryServer | null = null;

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get("set-cookie") ?? "";
  const match = setCookie.match(/dwtor_session=([^;]+)/);
  return match ? `dwtor_session=${match[1]}` : "";
}

// Provide minimal next/headers cookies() mock when calling route handlers directly
let mockCookieHeader = "";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      if (name !== "dwtor_session") return undefined;
      const match = mockCookieHeader.match(/dwtor_session=([^;]+)/);
      return match ? { name, value: match[1] } : undefined;
    },
  }),
}));

describe("DWTor.cloud Backend API Suite", () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri("dwtor_cloud_test");
    process.env.MONGODB_URI = uri;
    process.env.JWT_SECRET = TEST_JWT_SECRET;
    resetMongooseCache();
    await mongoose.connect(uri);
    await seedDatabase({ closeConnection: false });
  }, 60000);

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    resetMongooseCache();
    if (mongod) {
      await mongod.stop();
    }
  });

  beforeEach(() => {
    mockCookieHeader = "";
  });

  it("authenticates seeded admin@dwtor.cloud, logs LoginLog, and allows /api/admin/users", async () => {
    const req = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.10.0.5" },
      body: JSON.stringify({ email: "admin@dwtor.cloud", password: "admin@123" }),
    });
    const res = await loginPost(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.user.role).toBe("admin");
    expect(data.user.isLoggedIn).toBe(true);

    mockCookieHeader = extractSessionCookie(res);
    expect(mockCookieHeader).toContain("dwtor_session=");

    const adminUsersRes = await adminUsersGet(
      new Request("http://localhost:3000/api/admin/users?search=admin")
    );
    expect(adminUsersRes.status).toBe(200);
    const usersData = await adminUsersRes.json();
    expect(usersData.users.length).toBeGreaterThanOrEqual(1);
    expect(usersData.users[0].passwordHash).toBeUndefined();

    const latestLog = await LoginLog.findOne({ email: "admin@dwtor.cloud", action: "login" })
      .sort({ createdAt: -1 })
      .lean();
    expect(latestLog).toBeTruthy();
    expect(latestLog?.ipAddress).toBe("10.10.0.5");
  });

  it("blocks non-admin user with 403 on /api/admin/users and records failed_login on wrong password", async () => {
    const regReq = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: "RBAC Tester",
        email: "rbac.tester@example.com",
        password: "Password123!",
        company: "Test Co",
      }),
    });
    const regRes = await registerPost(regReq);
    expect(regRes.status).toBe(201);
    mockCookieHeader = extractSessionCookie(regRes);

    const forbiddenRes = await adminUsersGet(
      new Request("http://localhost:3000/api/admin/users")
    );
    expect(forbiddenRes.status).toBe(403);

    const badLoginReq = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "rbac.tester@example.com",
        password: "wrong-password",
      }),
    });
    const badLoginRes = await loginPost(badLoginReq);
    expect(badLoginRes.status).toBe(401);

    const failedLog = await LoginLog.findOne({
      email: "rbac.tester@example.com",
      action: "failed_login",
    }).lean();
    expect(failedLog).toBeTruthy();

    const logoutRes = await logoutPost(
      new Request("http://localhost:3000/api/auth/logout", { method: "POST" })
    );
    expect(logoutRes.status).toBe(200);
    const userAfterLogout = await User.findOne({ email: "rbac.tester@example.com" }).lean();
    expect(userAfterLogout?.isLoggedIn).toBe(false);
    expect(userAfterLogout?.loginCount).toBe(1);
  });

  it("enforces token auth (401), zod validation (422), credit deduction on 200, and 429 when balance exhausted", async () => {
    const unauthRes = await newsGet(new Request("http://localhost:3000/api/v1/news"));
    expect(unauthRes.status).toBe(401);

    const regReq = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: "API Billing Tester",
        email: "billing.tester@example.com",
        password: "Password123!",
      }),
    });
    const regRes = await registerPost(regReq);
    expect(regRes.status).toBe(201);
    const { user } = await regRes.json();
    const token: string = user.apiToken;
    expect(token.startsWith("dwt_")).toBe(true);
    expect(user.creditBalanceUsd).toBe(5);

    // 422 invalid query param should deduct $0
    const badParamRes = await newsGet(
      new Request(`http://localhost:3000/api/v1/news?token=${token}&size=999`)
    );
    expect(badParamRes.status).toBe(422);
    const after422 = await User.findOne({ apiToken: token }).lean();
    expect(after422?.creditBalanceUsd).toBe(5);

    // 200 valid darkweb call should deduct $0.05
    const darkRes = await darkwebGet(
      new Request("http://localhost:3000/api/v1/darkweb?domain=acme-corp.example", {
        headers: { Authorization: `Bearer ${token}` },
      })
    );
    expect(darkRes.status).toBe(200);
    const darkJson = await darkRes.json();
    expect(darkJson.records.length).toBeGreaterThanOrEqual(1);
    expect(darkJson.meta.creditBalanceUsd).toBe(4.95);

    // 200 darkweb-answers should deduct $0.10 and include citations
    const ansRes = await darkwebAnswersGet(
      new Request(
        `http://localhost:3000/api/v1/darkweb-answers?token=${token}&q=acme-corp.example`
      )
    );
    expect(ansRes.status).toBe(200);
    const ansJson = await ansRes.json();
    expect(ansJson.citations.length).toBeGreaterThanOrEqual(1);
    expect(ansJson.meta.creditBalanceUsd).toBe(4.85);

    // NHI & Cookies endpoints
    const nhiRes = await nhiGet(
      new Request(`http://localhost:3000/api/v1/nhi?token=${token}&domain=acme-corp.example`)
    );
    expect(nhiRes.status).toBe(200);
    const cookieRes = await cookiesGet(
      new Request(`http://localhost:3000/api/v1/cookies?token=${token}&domain=acme-corp.example`)
    );
    expect(cookieRes.status).toBe(200);

    // Drain balance to $0.00 and expect 429
    await User.updateOne({ apiToken: token }, { $set: { creditBalanceUsd: 0 } });
    const exhaustedRes = await darkwebGet(
      new Request(`http://localhost:3000/api/v1/darkweb?token=${token}&q=vpn`)
    );
    expect(exhaustedRes.status).toBe(429);

    const usageCount = await ApiUsageLog.countDocuments({ apiToken: token, statusCode: 200 });
    expect(usageCount).toBe(4);
  });

  it("escapes regex metacharacters safely and stores contact sales inquiries", async () => {
    expect(escapeRegex("acme.*(corp)+[1]?")).toBe("acme\\.\\*\\(corp\\)\\+\\[1\\]\\?");

    const admin = await User.findOne({ email: "admin@dwtor.cloud" }).lean();
    const res = await darkwebGet(
      new Request(
        `http://localhost:3000/api/v1/darkweb?token=${admin?.apiToken}&q=${encodeURIComponent(".*([a-z")}`
      )
    );
    expect(res.status).toBe(200);

    const contactRes = await contactPost(
      new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: "QA Contact",
          workEmail: "qa.lead@enterprise.example",
          company: "Enterprise QA",
          productInterest: "Dark Web APIs",
          message: "Evaluating DWTor.cloud dark web monitoring and NHI APIs for 200 domains.",
        }),
      })
    );
    expect(contactRes.status).toBe(201);
    const saved = await SalesInquiry.findOne({ workEmail: "qa.lead@enterprise.example" }).lean();
    expect(saved?.status).toBe("new");
  });
});
