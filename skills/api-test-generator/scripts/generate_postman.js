#!/usr/bin/env node
/**
 * Sinh Postman Collection v2.1 + Environment từ cases.json.
 *
 * Usage:
 *   node scripts/generate_postman.js \
 *     --input 03-test-cases/cases.json \
 *     --out 05-postman \
 *     --student-id 25127001 \
 *     --base-url http://localhost:3000
 *
 * Không cần dependency ngoài (chỉ dùng fs/path của Node).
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
  "/api/cart",
  "/api/checkout",
  "/api/users/me",
  "/api/orders/my-orders",
  "/api/coupons",
  "/api/coupon-usage",
  "/api/admin",
];

function needsAuth(c) {
  if (c.authBearer === true || c.authBearer === "true") return true;
  const p = String((c.api && c.api.path) || "");
  return AUTH_PATHS.some((prefix) => p === prefix || p.startsWith(prefix + "/") || p.startsWith(prefix + "?"));
}

function buildUrl(baseUrl, c) {
  const p = String((c.api && c.api.path) || "/");
  let raw = "{{baseUrl}}" + (p.startsWith("/") ? p : "/" + p);
  if (c.query && typeof c.query === "object" && Object.keys(c.query).length > 0) {
    const qs = Object.entries(c.query)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join("&");
    raw += "?" + qs;
  }
  const clean = p.split("?")[0];
  return {
    raw,
    host: ["{{baseUrl}}"],
    path: clean.split("/").filter(Boolean),
  };
}

function buildTestScript(c) {
  const lines = [];
  const status = Number(c.expectedStatus || 200);
  lines.push(`pm.test("Status code = ${status}", function () {`);
  lines.push(`  pm.response.to.have.status(${status});`);
  lines.push(`});`);

  const expected = c.expectedResponse;
  if (expected && typeof expected === "object" && Object.keys(expected).length > 0) {
    lines.push(`pm.test("Response shape khớp spec", function () {`);
    lines.push(`  var j = pm.response.json();`);
    for (const key of Object.keys(expected)) {
      lines.push(`  pm.expect(j).to.have.property(${JSON.stringify(key)});`);
    }
    lines.push(`});`);
  } else if (typeof expected === "string" && expected.trim()) {
    lines.push(`pm.test("Body chứa nội dung kỳ vọng", function () {`);
    lines.push(`  pm.expect(pm.response.text()).to.include(${JSON.stringify(expected)});`);
    lines.push(`});`);
  }

  // Login success -> lưu token để các request sau dùng.
  const p = String((c.api && c.api.path) || "");
  if (p === "/api/login" && status === 200) {
    lines.push(`if (pm.response.code === 200 && pm.response.json().token) {`);
    lines.push(`  pm.environment.set("token", pm.response.json().token);`);
    lines.push(`}`);
  }

  if (c.isExtended) {
    lines.push(`// Extended case — bổ sung bởi human/author.`);
  }
  return lines;
}

function caseToItem(c) {
  const method = String((c.api && c.api.method) || "GET").toUpperCase();
  const headers = [{ key: "Accept", value: "application/json" }];
  if (needsAuth(c)) {
    headers.push({ key: "Authorization", value: "Bearer {{token}}" });
  }

  const request = {
    method,
    header: headers,
    url: buildUrl("{{baseUrl}}", c),
    description: `${c.name || ""}\nKỹ thuật: ${c.technique || ""}\nAI label: ${c.aiLabel || ""}`,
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

  return {
    name: `${c.id || "TC"} — ${c.name || ""}`.trim(),
    request,
    event: [
      {
        listen: "test",
        script: { type: "text/javascript", exec: buildTestScript(c) },
      },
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
  const studentId = args.studentId || metadata.studentId || "25127001";
  const baseUrl = args.baseUrl || metadata.baseUrl || "http://localhost:3000";

  const folders = new Map();
  for (const c of cases) {
    const slug = String((c.api && c.api.slug) || "misc");
    if (!folders.has(slug)) {
      folders.set(slug, {
        name: `${slug} — ${(c.api && c.api.name) || slug}`,
        item: [],
      });
    }
    folders.get(slug).item.push(caseToItem(c));
  }

  const prerequest = [
    "var sid = pm.environment.get('studentId') || pm.collectionVariables.get('studentId') || '" + studentId + "';",
    "pm.request.headers.upsert({ key: 'X-Student-Id', value: String(sid) });",
    "console.log('[X-Student-Id]', sid);",
  ];

  const collection = {
    info: {
      name: `${metadata.sut || "EShop"} API Tests`,
      description: "Sinh bởi api-test-generator. Mọi request có header X-Student-Id.",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
    },
    item: Array.from(folders.values()),
    event: [{ listen: "prerequest", script: { type: "text/javascript", exec: prerequest } }],
    variable: [
      { key: "baseUrl", value: baseUrl, type: "string" },
      { key: "studentId", value: studentId, type: "string" },
      { key: "token", value: "", type: "string" },
      { key: "adminToken", value: "", type: "string" },
    ],
  };

  const environment = {
    id: "eshop-api-tests-environment",
    name: `${metadata.sut || "EShop"} Environment`,
    values: [
      { key: "baseUrl", value: baseUrl, type: "default", enabled: true },
      { key: "studentId", value: studentId, type: "default", enabled: true },
      { key: "token", value: "", type: "default", enabled: true },
      { key: "adminToken", value: "", type: "default", enabled: true },
    ],
    _postman_variable_scope: "environment",
  };

  const outDir = path.resolve(args.out);
  fs.mkdirSync(outDir, { recursive: true });
  const colPath = path.join(outDir, "EShop_API_Tests.postman_collection.json");
  const envPath = path.join(outDir, "EShop_Environment.postman_environment.json");
  fs.writeFileSync(colPath, JSON.stringify(collection, null, 2), "utf8");
  fs.writeFileSync(envPath, JSON.stringify(environment, null, 2), "utf8");

  console.log(`Đã sinh ${colPath} (${folders.size} folders, ${cases.length} requests)`);
  console.log(`Đã sinh ${envPath}`);
}

main();
