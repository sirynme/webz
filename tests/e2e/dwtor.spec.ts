import { test, expect, type Page } from "@playwright/test";

function attachErrorGuards(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  return { consoleErrors, pageErrors };
}

async function assertCleanLayout(page: Page, expectedWidth: number) {
  await page.locator("h1").first().waitFor({ state: "visible" });
  const metrics = await page.evaluate(() => ({
    h1Count: document.querySelectorAll("h1").length,
    title: document.title,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.title.length).toBeGreaterThan(5);
  expect(metrics.h1Count).toBe(1);
  expect(metrics.innerWidth).toBe(expectedWidth);
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
}

test.describe("DWTor.cloud Full-Stack E2E Suite", () => {
  test("public pages render cleanly at mobile (375x812) and desktop (1440x900) with interactive controls", async ({
    browser,
  }) => {
    const publicRoutes = [
      "/",
      "/products/dark-web-api",
      "/pricing",
      "/docs",
      "/contact",
      "/login",
      "/register",
    ];

    for (const vp of [
      { name: "mobile", width: 375, height: 812 },
      { name: "desktop", width: 1440, height: 900 },
    ]) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();
      const { consoleErrors, pageErrors } = attachErrorGuards(page);

      for (const route of publicRoutes) {
        await page.goto(route, { waitUntil: "networkidle" });
        await assertCleanLayout(page, vp.width);
      }

      // Interactive checks on Homepage & Pricing
      await page.goto("/", { waitUntil: "networkidle" });
      await page.getByRole("tab", { name: "Open Web News" }).click();
      await expect(page.getByText('"feed": "open_news"')).toBeVisible();
      await page.getByRole("tab", { name: "Brand Protection" }).click();
      await expect(page.getByText(/lookalike phishing kits/i)).toBeVisible();

      await page.goto("/pricing", { waitUntil: "networkidle" });
      await page.getByRole("tab", { name: "Open Web APIs" }).click();
      await expect(page.getByText("$0.01 / req").first()).toBeVisible();

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
      await context.close();
    }
  });

  test("Developer E2E: register -> playground darkweb & news queries -> credit deduction -> add domain -> logout -> blocked from /admin", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    const { consoleErrors, pageErrors } = attachErrorGuards(page);

    const devEmail = `e2e.dev.${Date.now()}@dwtor-e2e.example`;
    await page.goto("/register", { waitUntil: "networkidle" });
    await page.fill("#reg-fullName", "E2E Developer");
    await page.fill("#reg-email", devEmail);
    await page.fill("#reg-company", "E2E Cyber Co");
    await page.fill("#reg-password", "StrongPass123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/dashboard");
    await assertCleanLayout(page, 1440);
    await expect(page.getByTestId("credit-balance-value")).toHaveText("$5.00");

    // Playground: /api/v1/darkweb ($0.05) -> $4.95
    await page.goto("/dashboard/playground", { waitUntil: "networkidle" });
    await page.selectOption("#pg-endpoint", "/api/v1/darkweb");
    await page.fill("#pg-domain", "acme-corp.example");
    await page.click('button[type="submit"]');
    await expect(page.getByTestId("playground-status")).toHaveText("HTTP 200");
    await expect(page.getByTestId("playground-json")).toContainText("dwt-dark-001");
    await expect(page.getByTestId("playground-balance")).toHaveText("$4.95");

    // Playground: /api/v1/news ($0.01) -> $4.94
    await page.selectOption("#pg-endpoint", "/api/v1/news");
    await page.fill("#pg-query", "AI");
    await page.click('button[type="submit"]');
    await expect(page.getByTestId("playground-status")).toHaveText("HTTP 200");
    await expect(page.getByTestId("playground-json")).toContainText("open_news");
    await expect(page.getByTestId("playground-balance")).toHaveText("$4.94");

    // Add verified domain
    await page.goto("/dashboard/domains", { waitUntil: "networkidle" });
    await page.fill("#domain-input", "e2e-corp.example");
    await page.click('button[type="submit"]');
    await expect(page.getByText("e2e-corp.example")).toBeVisible();

    // Regular user cannot access /admin
    await page.goto("/admin", { waitUntil: "networkidle" });
    expect(page.url()).toContain("/dashboard");

    // Logout
    await page.getByRole("button", { name: /logout/i }).click();
    await page.waitForURL("**/");

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test("Admin E2E: admin@dwtor.cloud login -> /admin KPIs -> /admin/users & history modal -> /admin/logs -> /admin/inquiries", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    const { consoleErrors, pageErrors } = attachErrorGuards(page);

    await page.goto("/login", { waitUntil: "networkidle" });
    await page.fill("#login-email", "admin@dwtor.cloud");
    await page.fill("#login-password", "admin@123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin");
    await assertCleanLayout(page, 1440);
    await expect(page.getByText("Platform Telemetry & User Monitoring")).toBeVisible();

    // /admin/users
    await page.goto("/admin/users", { waitUntil: "networkidle" });
    await assertCleanLayout(page, 1440);
    await expect(page.locator("table").getByText("admin@dwtor.cloud")).toBeVisible();
    await expect(page.locator("table").getByText("Logged In").first()).toBeVisible();

    // Open Login History modal
    await page.getByRole("button", { name: /view login history for admin@dwtor\.cloud/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // /admin/logs
    await page.goto("/admin/logs", { waitUntil: "networkidle" });
    await assertCleanLayout(page, 1440);
    await expect(page.getByText("Authentication Audit Logs")).toBeVisible();

    // /admin/inquiries
    await page.goto("/admin/inquiries", { waitUntil: "networkidle" });
    await assertCleanLayout(page, 1440);
    await expect(page.getByText("Enterprise Sales Inquiries")).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    await context.close();
  });
});
