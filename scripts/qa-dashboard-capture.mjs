import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.QA_BASE_URL || "http://localhost:3000";
const outDir = path.resolve(process.cwd(), "qa-screenshots");
fs.mkdirSync(outDir, { recursive: true });

async function captureDashboard() {
  const browser = await chromium.launch();
  const viewports = [
    { label: "mobile", width: 375, height: 812 },
    { label: "desktop", width: 1440, height: 900 },
  ];

  const uniqueEmail = `qa.dev.${Date.now()}@dwtor-qa.example`;
  let registered = false;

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

    if (!registered) {
      await page.goto(`${baseUrl}/register`, { waitUntil: "networkidle" });
      await page.fill("#reg-fullName", "QA Developer");
      await page.fill("#reg-email", uniqueEmail);
      await page.fill("#reg-company", "QA Security Labs");
      await page.fill("#reg-password", "DevPass123!");
      await page.click('button[type="submit"]');
      await page.waitForURL("**/dashboard", { timeout: 15000 });
      registered = true;
    } else {
      await page.goto(`${baseUrl}/login`, { waitUntil: "networkidle" });
      await page.fill("#login-email", uniqueEmail);
      await page.fill("#login-password", "DevPass123!");
      await page.click('button[type="submit"]');
      await page.waitForURL("**/dashboard", { timeout: 15000 });
    }

    await page.waitForTimeout(700);
    const dashMetrics = await page.evaluate(() => ({
      h1s: document.querySelectorAll("h1").length,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    if (dashMetrics.scrollWidth > dashMetrics.innerWidth) {
      throw new Error(`Overflow on /dashboard (${vp.label}): ${JSON.stringify(dashMetrics)}`);
    }
    await page.screenshot({
      path: path.join(outDir, `dashboard-${vp.label}.png`),
      fullPage: true,
    });

    // Playground
    await page.goto(`${baseUrl}/dashboard/playground`, { waitUntil: "networkidle" });
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="playground-json"]', { timeout: 10000 });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 0));
    const pgMetrics = await page.evaluate(() => ({
      h1s: document.querySelectorAll("h1").length,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    if (pgMetrics.scrollWidth > pgMetrics.innerWidth) {
      throw new Error(
        `Overflow on /dashboard/playground (${vp.label}): ${JSON.stringify(pgMetrics)}`
      );
    }
    await page.screenshot({
      path: path.join(outDir, `dashboard-playground-${vp.label}.png`),
      fullPage: true,
    });

    // Domains
    await page.goto(`${baseUrl}/dashboard/domains`, { waitUntil: "networkidle" });
    if (vp.label === "mobile") {
      await page.fill("#domain-input", "acme-corp.example");
      await page.click('button[type="submit"]');
      await page.waitForTimeout(500);
    }
    const domMetrics = await page.evaluate(() => ({
      h1s: document.querySelectorAll("h1").length,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    if (domMetrics.scrollWidth > domMetrics.innerWidth) {
      throw new Error(
        `Overflow on /dashboard/domains (${vp.label}): ${JSON.stringify(domMetrics)}`
      );
    }
    await page.screenshot({
      path: path.join(outDir, `dashboard-domains-${vp.label}.png`),
      fullPage: true,
    });

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Console/page errors in ${vp.label}: ${JSON.stringify({ consoleErrors, pageErrors })}`
      );
    }

    await context.close();
  }

  await browser.close();
  console.log("Dashboard QA capture completed cleanly.");
}

captureDashboard().catch((err) => {
  console.error(err);
  process.exit(1);
});
