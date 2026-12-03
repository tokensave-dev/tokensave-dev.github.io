import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve("src/pages");
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, name.name);
    if (name.isDirectory()) walk(path);
    else if (/\.(astro|md|mdx)$/.test(name.name)) files.push(path);
  }
}
walk(root);
const paths = new Set(["/", "/vs", "/benchmarks/", "/blog/", "/changelog/", "/community/"]);
for (const file of files) {
  const rel = file.slice(root.length + 1).replace(/(?:index)?\.astro$/, "").replace(/\.mdx?$/, "");
  if (rel && !rel.startsWith("..")) { paths.add(`/${rel}`); paths.add(`/${rel.replace(/index$/, "").replace(/\/$/, "")}/`); }
}
const missing = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const [, href] of text.matchAll(/\bhref=["'](\/[^"'#?]*)["']/g)) {
    
    if (paths.has(href) || existsSync(join("public", href.replace(/^\//, ""))) ||
        existsSync(join("public", href.replace(/\/$/, ""), "index.html"))) continue;
    missing.push(`${file}: ${href}`);
  }
}
if (missing.length) {
  console.error(`Unresolved local links:\n${missing.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`Checked ${files.length} Astro pages; no unresolved local links.`);
}
