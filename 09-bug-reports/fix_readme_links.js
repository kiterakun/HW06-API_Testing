const fs = require("fs");
const p = "09-bug-reports/README.md";
let md = fs.readFileSync(p, "utf8");
md = md.replace(/`https:\/\/github\.com\/kiterakun\/HW06-API_Testing\/issues\/(\d+)`/g,
  (m, n) => `[#${n}](https://github.com/kiterakun/HW06-API_Testing/issues/${n})`);
fs.writeFileSync(p, md);
console.log("done");
