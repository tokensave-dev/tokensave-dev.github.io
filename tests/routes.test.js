import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("legacy comparison hub and all eight public comparison routes are preserved", () => {
  const routes = [
    "vs", "vs-serena", "vs-code-review-graph", "vs-graphify", "vs-codegraph",
    "vs-leanctx", "vs-token-savior", "vs-graperoot", "vs-openwolf",
  ];
  for (const route of routes) {
    assert.ok(existsSync(`src/comparisons/${route}.html`), `missing /${route}`);
  }
});

test("all pages use the shared dark layout and navigation", () => {
  const layout = readFileSync("src/layouts/SiteLayout.astro", "utf8");
  assert.match(layout, /color-scheme: dark;/);
  assert.doesNotMatch(layout, /prefers-color-scheme: light/);
  assert.match(layout, /aria-label="Main navigation"/);
  const comparison = readFileSync("src/pages/[comparison].astro", "utf8");
  assert.match(comparison, /<SiteLayout /);
  assert.match(comparison, /getStaticPaths/);
});

test("counter integration remains public read-only and attribution is retained", () => {
  const page = readFileSync("src/pages/index.astro", "utf8");
  const counter = readFileSync("src/lib/counter.js", "utf8");
  assert.match(counter, /\/total/);
  assert.match(counter, /\/countries/);
  assert.doesNotMatch(counter, /\/increment/);
  assert.match(page, /SignPath Foundation/);
  assert.match(page, /ko-fi\.com\/aovestdipaperino/);
});

 test("documentation uses local routes and the shared layout", () => {
  const layout = readFileSync("src/layouts/SiteLayout.astro", "utf8");
  assert.match(layout, /href="\/docs\/">Documentation/);
  assert.doesNotMatch(layout, /docs\.tokensave\.dev/);
  for (const route of ["getting-started/installation","guides/indexing","reference/cli","reference/mcp","integrations/agents","troubleshooting/faq"]) {
    assert.match(readFileSync(`src/pages/docs/${route}/index.md`, "utf8"), /layouts\/DocsLayout\.astro/);
  }
});
