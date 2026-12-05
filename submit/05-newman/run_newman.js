#!/usr/bin/env node
/**
 * Chạy Newman trực tiếp bằng node (tránh wrapper newman.ps1 trên Windows làm sai args).
 * Tự login để lấy user/admin token, reset DB tùy chọn, lưu CLI log + HTML report.
 *
 * Usage:
 *   node 06-newman/run_newman.js --collection 05-postman/EShop_API_Tests.postman_collection.json \
 *     --report 06-newman/NewmanReport.html --log 06-newman/newman.log [--reset] [--title "..."]
 */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");
const NEWMAN = path.join(process.env.APPDATA || "", "npm", "node_modules", "newman", "bin", "newman.js");
const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].replace(/^--/, "");
    const v = argv[i + 1];
    if (v === undefined || v.startsWith("--")) { a[k] = "true"; continue; }
    a[k] = v; i++;
  }
  return a;
}

function post(p, body) {
  const data = JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = http.request(`${BASE}${p}`, {
      method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data), "X-Student-Id": "23120341" },
    }, (res) => {
      let raw = ""; res.on("data", (c) => raw += c); res.on("end", () => {
        try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error(raw)); }
      });
    });
    req.on("error", reject); req.write(data); req.end();
  });
}

function resetDb(sutBackend) {
  if (!sutBackend) return;
  const r = spawnSync(process.execPath, ["database.js"], { cwd: sutBackend, encoding: "utf8" });
  if (r.status !== 0) throw new Error("reset DB failed: " + r.stderr);
  console.log("[runner] DB reseeded");
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  const collection = a.collection || "05-postman/EShop_API_Tests.postman_collection.json";
  const environment = a.environment || "05-postman/EShop_Environment.postman_environment.json";
  const report = a.report || "06-newman/NewmanReport.html";
  const log = a.log || "06-newman/newman.log";
  const title = a.title || "HW06 API Tests";
  if (a.reset === "true") resetDb(a.sut);
  const user = await post("/api/login", { email: "test@eshop.com", password: "Test1234!" });
  const admin = await post("/api/login", { email: "admin@eshop.com", password: "Admin123!" });
  const args = [NEWMAN, "run", collection, "-e", environment,
    "--env-var", "studentId=23120341",
    "--env-var", `token=${user.token}`,
    "--env-var", `adminToken=${admin.token}`,
    "--env-var", `baseUrl=${BASE}`,
    "--delay-request", a["delay-request"] || "50",
    "--reporters", "cli,htmlextra,json",
    "--reporter-htmlextra-export", report,
    "--reporter-htmlextra-title", title,
    "--reporter-json-export", a.json || report.replace(/\.html$/i, ".json")];
  if (a.folder) args.push("--folder", a.folder);
  if (a.data) args.push("--data", a.data);
  if (a.iterationCount) args.push("--iteration-count", a.iterationCount);
  console.log("[runner] token/user + admin obtained; running Newman...");
  const r = spawnSync(process.execPath, args, { encoding: "utf8", cwd: process.cwd() });
  const out = (r.stdout || "") + (r.stderr || "");
  fs.mkdirSync(path.dirname(path.resolve(log)), { recursive: true });
  fs.writeFileSync(log, out, "utf8");
  console.log(out.split("\n").slice(-25).join("\n"));
  console.log(`[runner] exit=${r.status} report=${report} log=${log}`);
  process.exit(r.status === null ? 1 : r.status);
}
main().catch((e) => { console.error(e); process.exit(1); });
