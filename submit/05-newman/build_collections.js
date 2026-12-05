#!/usr/bin/env node
/**
 * Sinh 2 collection từ 03-test-cases/cases.json:
 *  - 05-postman/EShop_API_Tests.postman_collection.json        : đầy đủ 130 case (detect bug)
 *  - 05-postman/EShop_Regression.postman_collection.json       : subset regression (không dính bug), cho CI all-pass
 *
 * Cải tiến so với skill generator:
 *  - URL dạng string (Newman 6.x chạy được).
 *  - Auth đúng cho /api/categories (POST/PUT/DELETE cần adminToken).
 *  - Mỗi case stateful có folder riêng chứa các setup request từ case.setup → orderId luôn mới,
 *    không phụ thuộc thứ tự chạy (khắc phục G-05 state isolation).
 *  - Folder Auth login lấy token thật cho user/admin/tokenB ngay trong collection.
 *
 * Usage: node 06-newman/build_collections.js [--exclude 06-newman/excluded.json]
 */
"use strict";
const fs = require("fs");
const path = require("path");

const data = JSON.parse(fs.readFileSync("03-test-cases/cases.json", "utf8"));
const cases = data.cases || [];
let excluded = new Set();
const exclArg = process.argv.indexOf("--exclude");
if (exclArg >= 0 && fs.existsSync(process.argv[exclArg + 1])) {
  excluded = new Set(JSON.parse(fs.readFileSync(process.argv[exclArg + 1], "utf8")));
}

const AUTH_PATHS = ["/api/cart", "/api/checkout", "/api/users/me", "/api/orders/my-orders", "/api/coupons", "/api/coupon-usage", "/api/admin"];
function needsAuth(c) {
  if (c.authBearer === false || c.authBearer === "false") return false;
  if (c.authBearer === true || c.authBearer === "true") return true;
  const p = String((c.api && c.api.path) || "");
  const method = String((c.api && c.api.method) || "GET").toUpperCase();
  if (AUTH_PATHS.some((x) => p === x || p.startsWith(x + "/"))) return true;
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
  if (c.query && typeof c.query === "object" && Object.keys(c.query).length) {
    const arr = [];
    for (const [k, v] of Object.entries(c.query)) {
      const vals = Array.isArray(v) ? v : [v];
      for (const val of vals) arr.push(`${encodeURIComponent(k)}=${c.rawUrl ? String(val) : encodeURIComponent(String(val))}`);
    }
    raw += "?" + arr.join("&");
  }
  return raw;
}
function methodOf(c) { return String((c.api && c.api.method) || "GET").toUpperCase(); }

function buildTestScript(c) {
  const a = c.assert || {};
  const status = Number(c.expectedStatus || a.status || 200);
  const L = [
    `pm.test("Status code = ${status}", function () { pm.response.to.have.status(${status}); });`,
    `var txt = pm.response.text(); var j = null; try { j = JSON.parse(txt); } catch (e) {}`,
  ];
  if (a.contentType) L.push(`pm.test("Content-Type khớp", function () { pm.expect(String(pm.response.headers.get("Content-Type"))).to.include(${JSON.stringify(a.contentType)}); });`);
  if (a.contains) L.push(`pm.test("Body chứa nội dung kỳ vọng", function () { pm.expect(txt).to.include(${JSON.stringify(a.contains)}); });`);
  if (Array.isArray(a.notContains)) a.notContains.forEach((s) => L.push(`pm.test("Không chứa ${s}", function () { pm.expect(txt).to.not.include(${JSON.stringify(s)}); });`));
  if (a.bodyType === "array") L.push(`pm.test("Response là array", function () { pm.expect(Array.isArray(j), 'body phải là JSON array').to.equal(true); });`);
  if (typeof a.exactItems === "number") L.push(`pm.test("Số item = ${a.exactItems}", function () { pm.expect(j).to.be.an('array'); pm.expect(j.length).to.equal(${a.exactItems}); });`);
  if (typeof a.minItems === "number") L.push(`pm.test("Số item >= ${a.minItems}", function () { pm.expect(j).to.be.an('array'); pm.expect(j.length).to.be.at.least(${a.minItems}); });`);
  if (a.fields && typeof a.fields === "object") Object.entries(a.fields).forEach(([k, t]) => L.push(`pm.test("Field ${k} có kiểu ${t}", function () { pm.expect(j).to.be.an('object'); pm.expect(j).to.have.property(${JSON.stringify(k)}); pm.expect(typeof j[${JSON.stringify(k)}]).to.equal(${JSON.stringify(t)}); });`));
  if (Array.isArray(a.itemFields)) L.push(`pm.test("Mỗi item có đúng các field", function () { pm.expect(j).to.be.an('array'); j.forEach(function (it) { ${JSON.stringify(a.itemFields)}.forEach(function (f) { pm.expect(it).to.have.property(f); }); }); });`);
  if (Array.isArray(a.notFields)) L.push(`pm.test("Không lộ field nhạy cảm", function () { var arr = Array.isArray(j) ? j : [j]; arr.forEach(function (it) { if (it && typeof it === 'object') { ${JSON.stringify(a.notFields)}.forEach(function (f) { pm.expect(it).to.not.have.property(f); }); } }); });`);
  if (typeof a.custom === "string" && a.custom.trim()) L.push("// Assertion đặc thù (human review / extend)", a.custom);
  return L;
}

function authFolder() {
  const login = (name, email, password, saveVar) => ({
    name,
    request: {
      method: "POST",
      header: [{ key: "Accept", value: "application/json" }, { key: "Content-Type", value: "application/json" }],
      url: "{{baseUrl}}/api/login",
      body: { mode: "raw", raw: JSON.stringify({ email, password }, null, 2), options: { raw: { language: "json" } } },
      description: "Auth setup — lấy JWT thật từ SUT",
    },
    event: [{ listen: "test", script: { type: "text/javascript", exec: [
      `pm.test("Login ${saveVar} ok", function(){ pm.expect(pm.response.code).to.equal(200); });`,
      `if (pm.response.code === 200) { pm.environment.set(${JSON.stringify(saveVar)}, pm.response.json().token); }`,
    ] } }],
  });
  return {
    name: "Auth — lấy token thật (Setup)",
    item: [
      login("Login user → {{token}}", "test@eshop.com", "Test1234!", "token"),
      login("Login admin → {{adminToken}}", "admin@eshop.com", "Admin123!", "adminToken"),
    ],
  };
}

function setupItem(s, c) {
  const p = String(s.path || "/");
  const method = String(s.method || "GET").toUpperCase();
  const admin = p.startsWith("/api/admin") || p.startsWith("/api/categories");
  const headers = [{ key: "Accept", value: "application/json" }];
  if (admin) headers.push({ key: "Authorization", value: "Bearer {{adminToken}}" });
  else if (p === "/api/checkout" || p.startsWith("/api/orders")) headers.push({ key: "Authorization", value: "Bearer {{token}}" });
  const req = { method, header: headers, url: "{{baseUrl}}" + (p.startsWith("/") ? p : "/" + p), description: `Setup cho ${c.id}` };
  if (s.body && ["POST", "PUT", "PATCH"].includes(method)) {
    req.body = { mode: "raw", raw: JSON.stringify(s.body, null, 2), options: { raw: { language: "json" } } };
    headers.push({ key: "Content-Type", value: "application/json" });
  }
  const exec = [`pm.test("Setup ${c.id} step ${s.step} ok", function(){ pm.expect(pm.response.code).to.be.within(200, 299); });`];
  if (s.save) exec.push(`if (pm.response.code < 300 && pm.response.json()) { var b = pm.response.json(); pm.environment.set(${JSON.stringify(s.save)}, b.orderId || b.id); }`);
  return { name: `setup ${c.id} · ${s.step} · ${method} ${p}`, request: req, event: [{ listen: "test", script: { type: "text/javascript", exec } }] };
}

function caseItem(c) {
  const method = methodOf(c);
  const headers = [{ key: "Accept", value: "application/json" }];
  if (needsAuth(c)) headers.push({ key: "Authorization", value: authHeaderValue(c) });
  const request = {
    method, header: headers, url: buildUrl(c),
    description: [c.name, `AI label: ${c.aiLabel}`, c.bugId ? `Bug: ${c.bugId}` : "", c.notes || ""].filter(Boolean).join("\n"),
  };
  if (c.body && typeof c.body === "object" && Object.keys(c.body).length && ["POST", "PUT", "PATCH"].includes(method)) {
    request.body = { mode: "raw", raw: JSON.stringify(c.body, null, 2), options: { raw: { language: "json" } } };
    headers.push({ key: "Content-Type", value: "application/json" });
  }
  const item = { name: `${c.id} — ${c.name || ""}`.trim(), request, event: [{ listen: "test", script: { type: "text/javascript", exec: buildTestScript(c) } }] };
  if (/MANUAL\/E2E/i.test(String(c.notes || ""))) item.disabled = true;
  return item;
}

function toItem(c) {
  if (Array.isArray(c.setup) && c.setup.length) {
    return { name: `${c.id} — stateful (setup + case)`, item: [...c.setup.map((s) => setupItem(s, c)), caseItem(c)] };
  }
  return caseItem(c);
}

function buildCollection(selected, name, out) {
  const folders = new Map();
  for (const c of selected) {
    const slug = String((c.api && c.api.slug) || "misc");
    if (!folders.has(slug)) folders.set(slug, { name: `${slug} — ${(c.api && c.api.name) || slug}`, item: [] });
    folders.get(slug).item.push(toItem(c));
  }
  const prerequest = [
    `var sid = pm.environment.get('studentId') || pm.collectionVariables.get('studentId') || '23120341';`,
    `pm.request.headers.upsert({ key: 'X-Student-Id', value: String(sid) });`,
    `console.log('[X-Student-Id]', sid);`,
  ];
  const variable = [
    { key: "baseUrl", value: "http://127.0.0.1:3000", type: "string" },
    { key: "studentId", value: "23120341", type: "string" },
    { key: "token", value: "", type: "string" },
    { key: "adminToken", value: "", type: "string" },
    { key: "invalidToken", value: "invalid.token.here", type: "string" },
    { key: "orderId", value: "1", type: "string" },
    { key: "orderBId", value: "2", type: "string" },
    { key: "tokenB", value: "", type: "string" },
  ];
  const collection = {
    info: { name, description: "HW06 API Testing — X-Student-Id qua pre-request; setup stateful theo case.setup; assertions human-reviewed.", schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
    item: [authFolder(), ...Array.from(folders.values())],
    event: [{ listen: "prerequest", script: { type: "text/javascript", exec: prerequest } }],
    variable,
  };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(collection, null, 2), "utf8");
  console.log(`${name}: ${selected.length} case → ${out}`);
}

const full = cases; // full suite giữ nguyên 130 case (kể cả case INCOMPLETE để minh bạch)
buildCollection(full, "EShop API Tests — FULL (FR-05 / FR-10 / FR-14)", "05-postman/EShop_API_Tests.postman_collection.json");
const regression = cases.filter((c) => !c.bugId && !excluded.has(c.id)); // CI all-pass: bỏ case dính bug + 2 case INCOMPLETE mơ hồ
buildCollection(regression, "EShop API Tests — REGRESSION (known bugs excluded)", "05-postman/EShop_Regression.postman_collection.json");
fs.writeFileSync("06-newman/regression_case_ids.json", JSON.stringify(regression.map((c) => c.id), null, 2), "utf8");
console.log(`Regression case ids: ${regression.length}`);
