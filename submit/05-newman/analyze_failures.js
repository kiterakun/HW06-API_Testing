#!/usr/bin/env node
/* Đối chiếu kết quả Newman JSON với cases.json → bảng failure có bugId/nhãn audit. */
"use strict";
const fs = require("fs");
const run = JSON.parse(fs.readFileSync(process.argv[2] || "06-newman/Newman_FULL.json", "utf8")).run;
const cases = JSON.parse(fs.readFileSync("03-test-cases/cases.json", "utf8")).cases;
const byId = Object.fromEntries(cases.map((c) => [c.id, c]));
const rows = [];
for (const ex of run.executions) {
  const failed = (ex.assertions || []).filter((a) => a.error && !a.skipped);
  if (!failed.length) continue;
  const m = String(ex.item.name || "").match(/^([A-Z]+-\w+-\d+)/);
  const id = m ? m[1] : ex.item.name;
  const c = byId[id] || {};
  rows.push({
    id,
    name: ex.item.name,
    expected: c.expectedStatus,
    actual: ex.response && ex.response.code,
    bugId: c.bugId || "",
    aiLabel: c.aiLabel || "",
    failedTests: failed.map((a) => a.test || (a.error && a.error.test) || "").join(" | "),
  });
}
const lines = ["# Failure analysis — Newman baseline", "", `Tổng: ${rows.length} request có assertion FAIL`, "",
  "| Case | Expected | Actual | bugId | AI label | Assertion fail |", "|---|---:|---:|---|---|---|"];
for (const r of rows) lines.push(`| ${r.id} | ${r.expected ?? "-"} | ${r.actual ?? "-"} | ${r.bugId || "-"} | ${r.aiLabel || "-"} | ${r.failedTests.replace(/\|/g, "/")} |`);
fs.writeFileSync("06-newman/failure_analysis.md", lines.join("\n") + "\n", "utf8");
console.log(`Wrote ${rows.length} rows → 06-newman/failure_analysis.md`);
