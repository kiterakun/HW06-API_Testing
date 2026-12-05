#!/usr/bin/env node
/**
 * Sinh Postman Collection v2.1 + Environment từ cases.json (đã áp dụng B4 review).
 *
 * Cải tiến B5:
 *  - Đọc case.assert → phát ra pm.test(...) THẬT (type, length, field, forbidden content).
 *    Không để placeholder <string>/<number> trong script.
 *  - authBearer:false được ưu tiên over path-based auth detection.
 *  - authToken cho phép token invalid ({{invalidToken}}).
 *  - rawUrl:true giữ payload đã encode trên wire.
 *  - Folder "Setup" chứa request tạo đơn / set trạng thái (G-05 state isolation).
 *  - Mọi request có X-Student-Id qua pre-request script collection.
 *
 * Usage:
 *   node scripts/generate_postman.js --input 03-test-cases/cases.json \
 *     --out 05-postman --student-id 23120341 --base-url http://localhost:3000
 */
"use strict";

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = { input: "", out: "", studentId: "", baseUrl: "" };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const val = argv[i + 1];
    if (!val || val.startsWith("--")) continue;
    if (flag === "--input") args.input = val;
    if (flag === "--out") args.out = val;
    if (flag === "--student-id") args.studentId = val;
    if (flag === "--base-url") args.baseUrl = val;
  }
  return args;
}

const AUTH_PATHS = [
  "/api/cart", "/api/checkout", "/api/users/me", "/api/orders/my-orders",
  "/api/coupons", "/api/coupon-usage", "/api/admin",
];

function needsAuth(c) {
  if (c.authBearer === false || c.authBearer === "false") return false;
  if (c.authBearer === true || c.authBearer === "true") return true;
  const p = String((c.api && c.api.path) || "");
  const method = String((c.api && c.api.method) || "GET").toUpperCase();
  if (AUTH_PATHS.some((prefix) => p === prefix || p.startsWith(prefix + "/") || p.startsWith(prefix + "?"))) return true;
  // FR-14: POST/PUT/DELETE /api/categories require admin token (GET is public).
  if (p === "/api/categories" || p.startsWith("/api/categories/")) return method !== "GET";
  return false;
}

function authHeaderValue(c) {
  if (c.authToken) return `Bearer ${c.authToken}`;
  const p = String((c.api && c.api.path) || "");
  if (p.startsWith("/api/admin") || p.startsWith("/api/categories")) return "Bearer {{adminToken}}";
  return "Bearer {{token}}";
}

function buildUrl(c) {
  const p = String((c.api && c.api.path) || "/");
  let raw = "{{baseUrl}}" + (p.startsWith("/") ? p : "/" + p);
  if (c.query && typeof c.query === "object" && Object.keys(c.query).length > 0) {
    const qs = c.rawUrl
      ? Object.entries(c.query).map(([k, v]) => `${k}=${String(v)}`).join("&")
      : Object.entries(c.query).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join("&");
    raw += "?" + qs;
  }
  // Newman/postman-collection cần dạng string (hoặc object có host+path).
  // object chỉ có {raw} bị Newman 6.x báo "request url is empty" → dùng string.
  return raw;
}

function buildTestScript(c) {
  const a = c.assert || {};
  const status = Number(c.expectedStatus || a.status || 200);
  const lines = [];
  lines.push(`pm.test("Status code = ${status}", function () {`);
  lines.push(`  pm.response.to.have.status(${status});`);
  lines.push(`});`);
  lines.push(`var txt = pm.response.text();`);
  lines.push(`var j = null; try { j = JSON.parse(txt); } catch (e) {}`);

  if (a.contentType) {
    lines.push(`pm.test("Content-Type khớp", function () {`);
    lines.push(`  pm.expect(String(pm.response.headers.get("Content-Type"))).to.include(${JSON.stringify(a.contentType)});`);
    lines.push(`});`);
  }
  if (a.contains) {
    lines.push(`pm.test("Body chứa nội dung kỳ vọng", function () {`);
    lines.push(`  pm.expect(txt).to.include(${JSON.stringify(a.contains)});`);
    lines.push(`});`);
  }
  if (Array.isArray(a.notContains)) {
    a.notContains.forEach((s) => {
      lines.push(`pm.test("Không chứa ${s}", function () {`);
      lines.push(`  pm.expect(txt).to.not.include(${JSON.stringify(s)});`);
      lines.push(`});`);
    });
  }
  if (a.bodyType === "array") {
    lines.push(`pm.test("Response là array", function () {`);
    lines.push(`  pm.expect(Array.isArray(j), 'body phải là JSON array').to.equal(true);`);
    lines.push(`});`);
  }
  if (typeof a.exactItems === "number") {
    lines.push(`pm.test("Số item = ${a.exactItems}", function () {`);
    lines.push(`  pm.expect(j).to.be.an('array');`);
    lines.push(`  pm.expect(j.length).to.equal(${a.exactItems});`);
    lines.push(`});`);
  }
  if (typeof a.minItems === "number") {
    lines.push(`pm.test("Số item >= ${a.minItems}", function () {`);
    lines.push(`  pm.expect(j).to.be.an('array');`);
    lines.push(`  pm.expect(j.length).to.be.at.least(${a.minItems});`);
    lines.push(`});`);
  }
  if (a.fields && typeof a.fields === "object") {
    Object.entries(a.fields).forEach(([k, t]) => {
      lines.push(`pm.test("Field ${k} có kiểu ${t}", function () {`);
      lines.push(`  pm.expect(j).to.be.an('object');`);
      lines.push(`  pm.expect(j).to.have.property(${JSON.stringify(k)});`);
      lines.push(`  pm.expect(typeof j[${JSON.stringify(k)}]).to.equal(${JSON.stringify(t)});`);
      lines.push(`});`);
    });
  }
  if (Array.isArray(a.itemFields)) {
    lines.push(`pm.test("Mỗi item có đúng các field", function () {`);
    lines.push(`  pm.expect(j).to.be.an('array');`);
    lines.push(`  j.forEach(function (it) { ${JSON.stringify(a.itemFields)}.forEach(function (f) { pm.expect(it).to.have.property(f); }); });`);
    lines.push(`});`);
  }
  if (Array.isArray(a.notFields)) {
    lines.push(`pm.test("Không lộ field nhạy cảm", function () {`);
    lines.push(`  var arr = Array.isArray(j) ? j : [j];`);
    lines.push(`  arr.forEach(function (it) { if (it && typeof it === 'object') { ${JSON.stringify(a.notFields)}.forEach(function (f) { pm.expect(it).to.not.have.property(f); }); } });`);
    lines.push(`});`);
  }
  if (typeof a.custom === "string" && a.custom.trim()) {
    lines.push(`// Assertion đặc thù (human review / extend)`);
    lines.push(a.custom);
  }
  if (c.isExtended) lines.push(`// Extended case — bổ sung bởi human review.`);
  if (c.manual) lines.push(`// MANUAL/E2E — không tự động hóa bằng Newman.`);
  return lines;
}

function caseToItem(c) {
  const method = String((c.api && c.api.method) || "GET").toUpperCase();
  const headers = [{ key: "Accept", value: "application/json" }];
  if (needsAuth(c)) headers.push({ key: "Authorization", value: authHeaderValue(c) });

  const request = {
    method,
    header: headers,
    url: buildUrl(c),
    description: [
      c.name || "",
      `Kỹ thuật: ${c.technique || ""}`,
      `AI label: ${c.aiLabel || ""}${c.humanLabel ? ` | Human: ${c.humanLabel}` : ""}`,
      c.bugId ? `Bug: ${c.bugId}` : "",
      c.setupFolder ? `Setup: chạy ${c.setupFolder} trước case này` : "",
      c.notes || "",
    ].filter(Boolean).join("\n"),
  };

  const body = c.body;
  if (body && typeof body === "object" && Object.keys(body).length > 0 && ["POST", "PUT", "PATCH"].includes(method)) {
    request.body = {
      mode: "raw",
      raw: JSON.stringify(body, null, 2),
      options: { raw: { language: "json" } },
    };
    headers.push({ key: "Content-Type", value: "application/json" });
  }

  const item = {
    name: `${c.id || "TC"} — ${c.name || ""}`.trim(),
    request,
    event: [{ listen: "test", script: { type: "text/javascript", exec: buildTestScript(c) } }],
  };
  if (/MANUAL\/E2E/i.test(String(c.notes || ""))) item.disabled = true;
  return item;
}

function setupItem(name, method, endpoint, body, auth, saveVar) {
  const headers = [{ key: "Accept", value: "application/json" }];
  if (auth) headers.push({ key: "Authorization", value: "Bearer {{adminToken}}" });
  const req = { method, header: headers, url: "{{baseUrl}}" + endpoint, description: "Setup cho stateful FR-10 (G-05)" };
  if (body && ["POST", "PUT"].includes(method)) {
    req.body = { mode: "raw", raw: JSON.stringify(body, null, 2), options: { raw: { language: "json" } } };
    headers.push({ key: "Content-Type", value: "application/json" });
  }
  const exec = [`pm.test("Setup ${name} ok", function(){ pm.expect(pm.response.code).to.be.within(200,299); });`];
  if (saveVar) {
    exec.push(`if (pm.response.code < 300 && pm.response.json()) { pm.environment.set(${JSON.stringify(saveVar)}, pm.response.json().orderId || pm.response.json().id); }`);
  }
  return { name, request: req, event: [{ listen: "test", script: { type: "text/javascript", exec } }] };
}

function buildSetupFolder() {
  const checkout = { total_amount: 500000, shipping_address: "123 Le Loi, TP.HCM" };
  return {
    name: "Setup — FR-10 state isolation (chạy trước case stateful)",
    item: [
      setupItem("Create order → {{orderId}}", "POST", "/api/checkout", checkout, true, "orderId"),
      setupItem("Set order → confirmed", "PUT", "/api/admin/orders/{{orderId}}/status", { status: "confirmed" }, true),
      setupItem("Set order → shipping", "PUT", "/api/admin/orders/{{orderId}}/status", { status: "shipping" }, true),
      setupItem("Set order → delivered", "PUT", "/api/admin/orders/{{orderId}}/status", { status: "delivered" }, true),
      setupItem("Set order → canceled", "PUT", "/api/admin/orders/{{orderId}}/status", { status: "canceled" }, true),
      setupItem("Register user B", "POST", "/api/register", { name: "User B", email: "userb@eshop.com", password: "Passw0rd!" }, false),
      setupItem("Login user B → {{tokenB}}", "POST", "/api/login", { email: "userb@eshop.com", password: "Passw0rd!" }, false),
      setupItem("Create order B → {{orderBId}}", "POST", "/api/checkout", { total_amount: 200000, shipping_address: "456 Le Loi" }, false, "orderBId"),
      setupItem("Login admin → {{adminToken}}", "POST", "/api/login", { email: "admin@eshop.com", password: "Admin123!" }, false),
    ],
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input || !args.out) {
    console.error("Thiếu --input hoặc --out. Xem --help trong reference.");
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(args.input, "utf8"));
  const cases = data.cases || [];
  const metadata = data.metadata || {};
  const studentId = args.studentId || metadata.studentId || "23120341";
  const baseUrl = args.baseUrl || metadata.baseUrl || "http://localhost:3000";

  const folders = new Map();
  for (const c of cases) {
    const slug = String((c.api && c.api.slug) || "misc");
    if (!folders.has(slug)) folders.set(slug, { name: `${slug} — ${(c.api && c.api.name) || slug}`, item: [] });
    folders.get(slug).item.push(caseToItem(c));
  }

  const prerequest = [
    `var sid = pm.environment.get('studentId') || pm.collectionVariables.get('studentId') || '${studentId}';`,
    `pm.request.headers.upsert({ key: 'X-Student-Id', value: String(sid) });`,
    `console.log('[X-Student-Id]', sid);`,
  ];

  const variable = [
    { key: "baseUrl", value: baseUrl, type: "string" },
    { key: "studentId", value: studentId, type: "string" },
    { key: "token", value: "", type: "string" },
    { key: "adminToken", value: "", type: "string" },
    { key: "invalidToken", value: "invalid.token.here", type: "string" },
    { key: "orderId", value: "1", type: "string" },
    { key: "orderBId", value: "2", type: "string" },
    { key: "tokenB", value: "", type: "string" },
  ];

  const collection = {
    info: {
      name: `${metadata.sut || "EShop"} API Tests — FR-05 / FR-10 / FR-14`,
      description: "Sinh bởi api-test-generator (B5). Mọi request có X-Student-Id. Assertions lấy từ case.assert (human-reviewed).",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    item: [buildSetupFolder(), ...Array.from(folders.values())],
    event: [{ listen: "prerequest", script: { type: "text/javascript", exec: prerequest } }],
    variable,
  };

  const environment = {
    id: "eshop-api-tests-environment",
    name: `${metadata.sut || "EShop"} Environment`,
    values: variable.map((v) => ({ key: v.key, value: v.value, type: "default", enabled: true })),
    _postman_variable_scope: "environment",
  };

  const outDir = path.resolve(args.out);
  fs.mkdirSync(outDir, { recursive: true });
  const colPath = path.join(outDir, "EShop_API_Tests.postman_collection.json");
  const envPath = path.join(outDir, "EShop_Environment.postman_environment.json");
  fs.writeFileSync(colPath, JSON.stringify(collection, null, 2), "utf8");
  fs.writeFileSync(envPath, JSON.stringify(environment, null, 2), "utf8");

  const disabled = cases.filter((c) => /MANUAL\/E2E/i.test(String(c.notes || ""))).length;
  console.log(`Đã sinh ${colPath} (${folders.size} API folders + 1 Setup folder, ${cases.length} requests, ${disabled} disabled/manual)`);
  console.log(`Đã sinh ${envPath}`);
}

main();
