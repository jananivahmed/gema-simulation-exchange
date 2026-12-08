// Usage: npm run new -- my-report-file-name
// Copies templates/report-template.md to src/reports/my-report-file-name.md
// and creates an image folder for it.
import fs from "node:fs";

const slug = (process.argv[2] || "").toLowerCase();
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error("Give a file name in lowercase words joined by hyphens, e.g. npm run new -- chest-drain-trainer");
  process.exit(1);
}
const target = `src/reports/${slug}.md`;
if (fs.existsSync(target)) {
  console.error(`${target} already exists.`);
  process.exit(1);
}
const today = new Date();
const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
const text = fs
  .readFileSync("templates/report-template.md", "utf8")
  .replace(/^date: .*$/m, `date: ${iso}`)
  .replaceAll("file-name-of-this-report", slug);
fs.writeFileSync(target, text);
fs.mkdirSync(`src/images/reports/${slug}`, { recursive: true });
fs.writeFileSync(`src/images/reports/${slug}/.gitkeep`, "");
console.log(`Created ${target}\nPut images in src/images/reports/${slug}/`);
