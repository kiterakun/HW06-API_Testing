#!/usr/bin/env node
/** Chụp screenshot trang GitHub Actions run công khai bằng Playwright. */
"use strict";
const { chromium } = require("playwright");
const [url, out] = process.argv.slice(2);
if (!url || !out) { console.error("usage: node capture_run_screenshot.js <run-url> <out.png>"); process.exit(1); }
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(3500);
  const title = await page.title();
  console.log(`HTTP ${res && res.status()} — title: ${title}`);
  if (/Sign in|login/i.test(title)) throw new Error("GitHub yêu cầu đăng nhập — không chụp được ẩn danh");
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
  console.log(`Saved ${out}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
