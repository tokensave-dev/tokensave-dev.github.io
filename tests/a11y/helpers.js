import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";

export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
export const BLOCKING_IMPACTS = new Set(["critical", "serious"]);

// Every public page in the production build: each dist index.html, plus 404.html.
export function publicRoutes() {
  if (!existsSync("dist")) throw new Error("dist/ is missing: run `npm run build` before the accessibility tests.");
  const routes = [];
  (function walk(dir, prefix) {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path, `${prefix}${name}/`);
      // Skip the meta-refresh stubs Astro generates for config redirects (old /docs/* URLs).
      else if (name === "index.html" && !/http-equiv="refresh"/.test(readFileSync(path, "utf8"))) routes.push(`/${prefix}`);
    }
  })("dist", "");
  if (existsSync("dist/404.html")) routes.push("/404.html");
  return routes.sort();
}

/** Keep tests hermetic: block analytics and stub the public counter. */
export async function stubNetwork(page, counter = { total: 123456789, flags: ["🇮🇹", "🇺🇸"] }) {
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => route.abort());
  await page.route(/\/total(\?|$)/, (route) =>
    counter ? route.fulfill({ json: { total: counter.total } }) : route.fulfill({ status: 503, body: "" }));
  await page.route(/\/countries\?/, (route) =>
    route.fulfill({ json: { flags: counter?.flags ?? [], total: counter?.flags.length ?? 0 } }));
}

export async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return violations;
}

export function formatViolations(violations) {
  return violations
    .map((v) => `[${v.impact}] ${v.id}: ${v.help}\n${v.nodes.slice(0, 5).map((n) => `    ${n.target.join(" ")}\n      ${(n.failureSummary ?? "").replace(/\n/g, "\n      ")}`).join("\n")}`)
    .join("\n");
}
