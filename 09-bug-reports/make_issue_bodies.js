#!/usr/bin/env node
/* Sinh body GitHub Issue cho 12 bug từ evidence.json (số liệu thật). */
"use strict";
const fs = require("fs");
const path = require("path");
const ev = JSON.parse(fs.readFileSync("09-bug-reports/evidence.json", "utf8"));
const REPO_RAW = "https://raw.githubusercontent.com/kiterakun/HW06-API_Testing/main/09-bug-reports/screenshots";
const dir = path.join(__dirname, "issue-bodies");
fs.mkdirSync(dir, { recursive: true });
const out = [];
for (const e of ev) {
  const md = `# ${e.id} — ${e.api}

**Severity:** ${e.severity} · **Student ID:** 23120341 · **Found by:** Newman full-suite + human review (2026-12-05)

## Summary
Response thực tế của SUT không khớp expectation theo đặc tả (SUT README / api_specification.md).

## Steps to reproduce
Xem chi tiết trong \`09-bug-reports/${e.id}.md\`. Tóm tắt: gửi request tới \`http://127.0.0.1:3000\` với header \`X-Student-Id: 23120341\` (mọi request đều có header này qua pre-request script).

## Expected
${e.expected}

## Actual
- Status code: **${e.finalStatus}**
- Response (nguyên văn, cắt tối đa 400 ký tự):

\`\`\`text
${e.finalResponse}
\`\`\`

## Test cases liên quan
${e.case}

## Evidence (screenshot đính kèm)
![${e.id} — request/response thật từ localhost](${REPO_RAW}/${e.id}.png)

- Newman HTML report: https://github.com/kiterakun/HW06-API_Testing/blob/main/06-newman/Newman_FULL.html
- Chi tiết bug: https://github.com/kiterakun/HW06-API_Testing/blob/main/09-bug-reports/${e.id}.md
- Môi trường: EShop SUT \`ttbhanh/eshop-sut\`, backend chạy tại \`127.0.0.1:3000\`, DB seed bằng \`node database.js\`.
`;
  fs.writeFileSync(path.join(dir, `${e.id}.md`), md, "utf8");
  out.push({ id: e.id, title: `${e.id} [${e.severity}] ${e.api} — ${e.expected.slice(0, 60)}`, body: path.join(dir, `${e.id}.md`).replace(/\\/g, "/"), screenshot: `${REPO_RAW}/${e.id}.png` });
}
fs.writeFileSync("09-bug-reports/issue-plan.json", JSON.stringify(out, null, 2), "utf8");
console.log(`Generated ${out.length} issue bodies`);
