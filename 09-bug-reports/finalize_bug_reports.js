#!/usr/bin/env node
/* Điền evidence thật + link GitHub Issue vào 12 bug report. */
"use strict";
const fs = require("fs");
const path = require("path");
const ev = JSON.parse(fs.readFileSync("09-bug-reports/evidence.json", "utf8"));
const links = JSON.parse(fs.readFileSync("09-bug-reports/issue-links.json", "utf8").replace(/^\uFEFF/, ""));
for (const e of ev) {
  const p = path.join("09-bug-reports", `${e.id}.md`);
  let md = fs.readFileSync(p, "utf8");
  const section = `## 6. Evidence

| Loại | Đường dẫn / Link |
|---|---|
| Screenshot bug (thật, Playwright) | [${e.id}.png](screenshots/${e.id}.png) |
| GitHub Issue | ${links[e.id]} |
| Response thực tế | HTTP **${e.finalStatus}** — \`${e.finalResponse.replace(/\|/g, "\\|").replace(/\n/g, " ").slice(0, 180)}\` |
| Newman HTML report | [Newman_FULL.html](../06-newman/Newman_FULL.html) — case ${e.case} |
| Newman log / phân tích | [failure_analysis.md](../06-newman/failure_analysis.md) |
| Script tạo evidence | \`09-bug-reports/capture_evidence.js\` (chạy lại được) |

> Mọi request mang header \`X-Student-Id: 23120341\` qua pre-request script; screenshot chụp từ response thật tại \`127.0.0.1:3000\`.

`;
  if (/## 6\. Evidence/.test(md)) {
    md = md.replace(/## 6\. Evidence[\s\S]*?(?=## 7\.)/, section);
  } else {
    md += "\n" + section;
  }
  md = md.replace(/\| Trạng thái \|[^\n]*\|/, `| Trạng thái | Open — [GitHub Issue ${links[e.id]}](${links[e.id]}) |`);
  fs.writeFileSync(p, md, "utf8");
  console.log(`${p} <- ${links[e.id]}`);
}
