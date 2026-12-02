const fs = require("node:fs");
const path = require("node:path");

// 1. Ažuriraj GitHub Actions raspored: samo srijedom (3) u 06:17 i 07:17 UTC (08:17 u Zagrebu)
const workflowPath = path.join(__dirname, ".github", "workflows", "publish-blog.yml");
let wf = fs.readFileSync(workflowPath, "utf8");

wf = wf.replace(
  /cron:\s*["'][^"']+["']/,
  'cron: "17 6,7 * * 3"'
);
wf = wf.replace(
  "Check whether it is 08:00 in Zagreb",
  "Check whether it is Wednesday at or after 08:00 in Zagreb"
);
fs.writeFileSync(workflowPath, wf, "utf8");

// 2. Popravi scripts/blog-publish-due.js da ne blokira objavu ako GitHub kasni nakon 08:00
const duePath = path.join(__dirname, "scripts", "blog-publish-due.js");
let due = fs.readFileSync(duePath, "utf8");

// Pretvori strogu provjeru točnog sata (=== 8 ili === "08") u >= 8
due = due
  .replace(/hour\s*===\s*["']?0?8["']?/g, "Number(hour) >= 8")
  .replace(/hours\s*===\s*["']?0?8["']?/g, "Number(hours) >= 8")
  .replace(/sat\s*===\s*["']?0?8["']?/g, "Number(sat) >= 8");

fs.writeFileSync(duePath, due, "utf8");

console.log("Raspored prebacen na srijedu u 08:17 i ublazena provjera sata!");
fs.unlinkSync(__filename);
