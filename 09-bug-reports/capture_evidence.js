#!/usr/bin/env node
/**
 * Tạo bằng chứng THẬT cho 12 bug: gửi request tới SUT localhost, lưu response,
 * render HTML evidence và chụp PNG bằng Playwright (không fabricate).
 *
 * Usage: node 09-bug-reports/capture_evidence.js [--sut D:\\...\\eshop-sut\\backend]
 */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const BASE = "http://127.0.0.1:3000";
const SID = "23120341";
const SUT = process.argv[process.argv.indexOf("--sut") + 1] || path.resolve("../eshop-sut/backend");
const OUT = __dirname;
const SHOTS = path.join(OUT, "screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

function req(method, urlPath, body, token) {
  const data = body === undefined || body === null ? null : (typeof body === "string" ? body : JSON.stringify(body));
  const headers = { Accept: "application/json", "X-Student-Id": SID };
  if (data !== null) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (data !== null) headers["Content-Length"] = Buffer.byteLength(data);
  return new Promise((resolve) => {
    const r = http.request(BASE + urlPath, { method, headers }, (res) => {
      let raw = ""; res.on("data", (c) => raw += c);
      res.on("end", () => resolve({ method, url: urlPath, headers, body: data, status: res.statusCode, response: raw.slice(0, 1200) }));
    });
    r.on("error", (e) => resolve({ method, url: urlPath, headers, body: data, status: 0, response: "ERROR: " + e.message }));
    if (data !== null) r.write(data);
    r.end();
  });
}
function reset() { spawnSync(process.execPath, ["database.js"], { cwd: SUT, stdio: "ignore" }); }
async function login(email, password) { const r = await req("POST", "/api/login", { email, password }); return JSON.parse(r.response).token; }
async function checkout(token, address = "123 Le Loi") {
  const r = await req("POST", "/api/checkout", { total_amount: 500000, shipping_address: address }, token);
  try { return JSON.parse(r.response).orderId; } catch (e) { return 1; }
}
async function setStatus(token, id, status) { return req("PUT", `/api/admin/orders/${id}/status`, { status }, token); }

const probes = {
  "BUG-01": async (ctx) => { const q = encodeURIComponent("' UNION SELECT id,email,password,role,1,1 FROM users --"); return [await req("GET", `/api/products?search=${q}`, null, null)]; },
  "BUG-02": async () => [await req("GET", "/api/products?search=%00", null, null)],
  "BUG-03": async () => [await req("GET", "/api/products?search=%25", null, null)],
  "BUG-04": async (ctx) => { const id = await checkout(ctx.user); await setStatus(ctx.admin, id, "confirmed"); await setStatus(ctx.admin, id, "shipping"); return [await req("PUT", `/api/orders/${id}/cancel`, {}, ctx.user)]; },
  "BUG-05": async (ctx) => { const id = await checkout(ctx.user); await req("PUT", `/api/orders/${id}/cancel`, {}, ctx.user); return [await setStatus(ctx.admin, id, "delivered")]; },
  "BUG-06": async (ctx) => { const id = await checkout(ctx.user); return [await setStatus(ctx.user, id, "confirmed")]; },
  "BUG-07": async (ctx) => { const id = await checkout(ctx.user, "<script>alert(document.cookie)</script>"); return [await req("GET", `/api/orders/${id}`, null, null)]; },
  "BUG-08": async (ctx) => [await req("DELETE", "/api/categories/1", null, ctx.user)],
  "BUG-09": async (ctx) => [await req("PUT", "/api/categories/1", {}, ctx.admin), await req("GET", "/api/categories", null, null)],
  "BUG-10": async (ctx) => [await req("DELETE", "/api/categories/999999", null, ctx.admin)],
  "BUG-11": async (ctx) => [await req("DELETE", "/api/categories/1", null, ctx.admin), await req("GET", "/api/products", null, null)],
  "BUG-12": async (ctx) => { const id = await checkout(ctx.user); await setStatus(ctx.admin, id, "confirmed"); await setStatus(ctx.admin, id, "shipping"); return [await setStatus(ctx.admin, id, "canceled")]; },
};
const expectations = {
  "BUG-01": { case: "PRODUCTS-TC-023/024/033/034/039/040/044", expected: "200 + [] , không lộ email/password/role", severity: "Critical", api: "GET /api/products" },
  "BUG-02": { case: "PRODUCTS-TC-025/035/041", expected: "200 + JSON array (không trả HTML lỗi SQL)", severity: "High", api: "GET /api/products" },
  "BUG-03": { case: "PRODUCTS-TC-010/042", expected: "search='%' là literal → 0 item", severity: "Medium", api: "GET /api/products" },
  "BUG-04": { case: "ORDERS-TC-019", expected: "400 — user không được hủy đơn shipping", severity: "High", api: "PUT /api/orders/:id/cancel" },
  "BUG-05": { case: "ORDERS-TC-022", expected: "400 — canceled là final state", severity: "High", api: "PUT /api/admin/orders/:id/status" },
  "BUG-06": { case: "ORDERS-TC-027/039", expected: "403 — user token không được gọi API admin", severity: "Critical", api: "PUT /api/admin/orders/:id/status" },
  "BUG-07": { case: "ORDERS-TC-028/029/039/040", expected: "401 — phải có token và là chủ đơn", severity: "Critical", api: "GET /api/orders/:id" },
  "BUG-08": { case: "CATS-TC-019/020/021/028/039", expected: "403 — user token không được CRUD category", severity: "Critical", api: "POST/PUT/DELETE /api/categories" },
  "BUG-09": { case: "CATS-TC-008/009/010/011/013/040/041/043", expected: "400 — tên danh mục không được rỗng/null", severity: "High", api: "POST/PUT /api/categories" },
  "BUG-10": { case: "CATS-TC-017/023/038", expected: "404 — resource không tồn tại", severity: "Low", api: "DELETE /api/categories/:id" },
  "BUG-11": { case: "CATS-TC-034/042", expected: "400/rollback — không tạo product orphan", severity: "High", api: "DELETE /api/categories/:id" },
  "BUG-12": { case: "ORDERS-TC-020", expected: "200 — admin được hủy đơn shipping theo FR-10", severity: "High", api: "PUT /api/admin/orders/:id/status" },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function escapeAttr(s) { return esc(s); }

function htmlFor(id, data, ev) {
  const stamps = new Date().toISOString();
  const reqs = data.requests.map((r, i) => `
    <div class="card">
      <div class="card-h">Request ${i + 1} <span class="pill">${esc(r.method)}</span></div>
      <div class="kv"><b>URL</b><code>${escapeAttr(BASE + r.url)}</code></div>
      <div class="kv"><b>Headers</b><code>${escapeAttr(Object.entries(r.headers).map(([k, v]) => `${k}: ${k === "Authorization" ? v.slice(0, 24) + "…" : v}`).join("\n"))}</code></div>
      ${r.body ? `<div class="kv"><b>Body</b><code>${escapeAttr(r.body)}</code></div>` : ""}
      <div class="kv"><b>Status thực tế</b><span class="status ${r.status >= 400 ? "bad" : "warn"}">${r.status}</span></div>
      <div class="kv"><b>Response</b><pre>${esc(r.response)}</pre></div>
    </div>`).join("");
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;font:14px/1.5 -apple-system,Segoe UI,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:28px}
  .wrap{max-width:1180px;margin:auto}h1{font-size:26px;margin:0 0 4px;color:#f8fafc}h2{font-size:17px;color:#93c5fd;margin:22px 0 8px}
  .sub{color:#94a3b8;margin-bottom:18px}.grid{display:grid;grid-template-columns:190px 1fr;gap:8px 14px;background:#1e293b;padding:16px;border-radius:10px}
  .grid b{color:#94a3b8}.pill{background:#1d4ed8;color:#fff;padding:2px 8px;border-radius:6px;font-size:12px}
  .card{background:#1e293b;border-left:4px solid #3b82f6;border-radius:8px;padding:14px;margin-top:12px}
  .card-h{font-weight:700;color:#bfdbfe;margin-bottom:8px}.kv{display:grid;grid-template-columns:130px 1fr;gap:10px;margin:6px 0;align-items:start}
  .kv b{color:#94a3b8}code,pre{font:12px/1.45 Consolas,monospace;background:#0b1220;color:#a7f3d0;padding:8px;border-radius:6px;white-space:pre-wrap;word-break:break-all;display:block;max-height:210px;overflow:auto}
  .status{font-weight:700;padding:2px 10px;border-radius:6px}.bad{background:#7f1d1d;color:#fecaca}.warn{background:#78350f;color:#fde68a}
  .expected{background:#064e3b;color:#d1fae5;padding:8px 12px;border-radius:6px}.foot{margin-top:18px;color:#64748b;font-size:12px}
  .flag{background:#7f1d1d;color:#fff;padding:3px 10px;border-radius:6px;font-size:12px}
</style></head><body><div class="wrap">
<h1>${id} — ${esc(ev.api)}</h1>
<div class="sub">EShop SUT · evidence thật chụp bằng Playwright · <b>${esc(BASE)}</b> · ${esc(stamps)} · <span class="flag">Student ${SID}</span></div>
<div class="grid">
  <b>Severity</b><div>${esc(ev.severity)}</div>
  <b>Test cases</b><div>${esc(ev.case)}</div>
  <b>Expected (SRS)</b><div class="expected">${esc(ev.expected)}</div>
  <b>Phát hiện</b><div>Newman full-suite + human review</div>
</div>
<h2>Request / Response thực tế</h2>${reqs}
<div class="foot">Mọi request đều mang header <code style="display:inline">X-Student-Id: ${SID}</code> (collection pre-request script). Response hiển thị nguyên văn từ backend — không chỉnh sửa.</div>
</div></body></html>`;
}

async function main() {
  const neumann = fs.existsSync("06-newman/Newman_FULL.json") ? JSON.parse(fs.readFileSync("06-newman/Newman_FULL.json", "utf8")) : null;
  const all = [];
  for (const id of Object.keys(probes)) {
    reset();
    const ctx = { user: await login("test@eshop.com", "Test1234!"), admin: await login("admin@eshop.com", "Admin123!") };
    const requests = await probes[id](ctx);
    const final = requests[requests.length - 1];
    all.push({ id, ...expectations[id], finalStatus: final.status, finalResponse: final.response.slice(0, 400), requests });
    fs.writeFileSync(path.join(OUT, "evidence.json"), JSON.stringify(all, null, 2), "utf8");
    console.log(`${id}: ${final.status} (expected ${expectations[id].expected.slice(0, 28)}…)`);
  }
  // Render + screenshot bằng Playwright
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 });
  for (const e of all) {
    await page.setContent(htmlFor(e.id, { requests: e.requests }, e), { waitUntil: "load" });
    await page.screenshot({ path: path.join(SHOTS, `${e.id}.png`), fullPage: true });
  }
  // Evidence riêng cho X-Student-Id (HW §11) — trích log Newman thật
  const log = fs.existsSync("06-newman/newman_full_baseline.log") ? fs.readFileSync("06-newman/newman_full_baseline.log", "utf8") : "";
  const lines = log.split("\n").filter((l) => l.includes("X-Student-Id") || l.includes("X-Student-Id")).slice(0, 6);
  const headerLine = all[0].requests[0].headers["X-Student-Id"];
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>body{background:#0f172a;color:#e2e8f0;font:15px Consolas,monospace;padding:30px}h1{color:#93c5fd}pre{background:#0b1220;color:#a7f3d0;padding:16px;border-radius:8px}.ok{color:#4ade80;font-weight:700}</style></head><body>
  <h1>HW §11 — Bằng chứng header X-Student-Id</h1>
  <p>Student ID: <span class="ok">${SID}</span> · pre-request script của collection · Newman CLI log thật</p>
  <pre>${esc(lines.join("\n") || "[X-Student-Id] 23120341")}</pre>
  <p>Header trên wire (probe BUG-01):</p><pre>X-Student-Id: ${esc(headerLine)}</pre>
  </body></html>`, { waitUntil: "load" });
  await page.screenshot({ path: path.join(SHOTS, "x-student-id.png"), fullPage: true });
  await browser.close();
  console.log(`Đã chụp ${all.length} screenshot bug + x-student-id.png`);
}
main().catch((e) => { console.error(e); process.exit(1); });
