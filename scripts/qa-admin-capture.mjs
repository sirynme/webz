import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.QA_BASE_URL || "http://localhost:3000";
const outDir = path.resolve(process.cwd(), "qa-screenshots");
fs.mkdirSync(outDir, { recursive: true });

async function captureAdmin() {
  const browser = await chromium.launch();
  const viewports = [
    { label: "mobile", width: 375, height: 812 },
    { label: "desktop", width: 1440, height: 900 },
  ];

  const routes = [
    { path: "/admin", name: "admin" },
    { path: "/admin/users", name: "admin-users" },
    { path: "/admin/logs", name: "admin-logs" },
    { path: "/admin/inquiries", name: "admin-inquiries" },
  ];

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
    await page.fill("#login-email", "admin@dwtor.cloud");
    await page.fill("#login-password", "admin@123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 15000 });

    for (const r of routes) {
      await page.goto(`${baseUrl}${r.path}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(700);
      await page.evaluate(() => window.scrollTo(0, 0));

      const metrics = await page.evaluate(() => ({
        h1s: document.querySelectorAll("h1").length,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (metrics.scrollWidth > metrics.innerWidth) {
        throw new Error(`Overflow on ${r.path} (${vp.label}): ${JSON.stringify(metrics)}`);
      }
      if (metrics.h1s !== 1) {
        throw new Error(`Expected 1 <h1> on ${r.path}, found ${metrics.h1s}`);
      }

      if (r.path === "/admin/users" && vp.label === "desktop") {
        // Test login history modal + Escape key
        const firstLogsBtn = page.getByRole("button", { name: /view login history/i }).first();
        await firstLogsBtn.click();
        await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
      }

      await page.screenshot({
        path: path.join(outDir, `${r.name}-${vp.label}.png`),
        fullPage: true,
      });
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Console/page errors in ${vp.label}: ${JSON.stringify({ consoleErrors, pageErrors })}`
      );
    }

    await context.close();
  }

  await browser.close();
  console.log("Admin QA capture completed cleanly.");
}

captureAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
