import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const targetPath = process.argv[2] || "/";
const shotName = process.argv[3] || "home";
const allow404 = process.argv.includes("--allow-404");
const baseUrl = process.env.QA_BASE_URL || "http://localhost:3000";

const outDir = path.resolve(process.cwd(), "qa-screenshots");
fs.mkdirSync(outDir, { recursive: true });

async function run() {
  const browser = await chromium.launch();
  const viewports = [
    { label: "mobile", width: 375, height: 812 },
    { label: "desktop", width: 1440, height: 900 },
  ];

  const results = [];

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    const page = await context.newPage();
    const consoleErrors = [];
    const pageErrors = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const txt = msg.text();
        if (allow404 && txt.includes("404 (Not Found)")) return;
        consoleErrors.push(txt);
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    const url = `${baseUrl}${targetPath}`;
    await page.goto(url, { waitUntil: "networkidle" });

    // Wait briefly for fonts/charts
    await page.waitForTimeout(300);

    const metrics = await page.evaluate(() => {
      const h1s = document.querySelectorAll("h1").length;
      const title = document.title;
      const scrollWidth = document.documentElement.scrollWidth;
      const innerWidth = window.innerWidth;
      return { h1s, title, scrollWidth, innerWidth };
    });

    // Test keyboard navigation (Tab + mobile drawer / dropdown if shell)
    if (vp.label === "mobile") {
      const menuBtn = page.getByRole("button", { name: /navigation menu/i });
      if (await menuBtn.count()) {
        await menuBtn.click();
        await page.waitForTimeout(150);
        const drawerVisible = await page
          .getByRole("dialog", { name: /mobile navigation/i })
          .isVisible();
        if (!drawerVisible) {
          throw new Error("Mobile drawer failed to open");
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
      }
    }

    const screenshotPath = path.join(outDir, `${shotName}-${vp.label}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });

    results.push({
      viewport: vp.label,
      url,
      ...metrics,
      overflow: metrics.scrollWidth > metrics.innerWidth,
      consoleErrors,
      pageErrors,
      screenshotPath,
    });

    await context.close();
  }

  await browser.close();
  console.log(JSON.stringify(results, null, 2));

  for (const r of results) {
    if (r.overflow) {
      throw new Error(
        `Horizontal overflow on ${r.viewport} (${r.url}): scrollWidth=${r.scrollWidth} > innerWidth=${r.innerWidth}`
      );
    }
    if (r.consoleErrors.length > 0 || r.pageErrors.length > 0) {
      throw new Error(
        `Runtime errors on ${r.viewport} (${r.url}): ${JSON.stringify({
          consoleErrors: r.consoleErrors,
          pageErrors: r.pageErrors,
        })}`
      );
    }
    if (r.h1s !== 1) {
      throw new Error(`Expected exactly 1 <h1> on ${r.url}, found ${r.h1s}`);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
