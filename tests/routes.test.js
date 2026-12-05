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

test("all pages use the shared layout, navigation and theme toggle", () => {
  const layout = readFileSync("src/layouts/SiteLayout.astro", "utf8");
  assert.match(layout, /color-scheme: dark;/);
  assert.match(layout, /:root\[data-theme="light"\] \{ color-scheme: light;/);
  assert.match(layout, /<ThemeInit \/>/);
  assert.match(layout, /<ThemeToggle \/>/);
  const toggle = readFileSync("src/components/ThemeToggle.astro", "utf8");
  assert.match(toggle, /class="theme-toggle-sun"/);
  assert.match(toggle, /class="theme-toggle-moon"/);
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

 test("documentation links point to the standalone docs site", () => {
  const layout = readFileSync("src/layouts/SiteLayout.astro", "utf8");
  assert.match(layout, /"https:\/\/docs\.tokensave\.dev\/", "Documentation"/);
  assert.match(layout, /href="https:\/\/docs\.tokensave\.dev\/">Documentation/);
  assert.ok(!existsSync("src/pages/docs"), "docs pages belong in tokensave-docs");
  for (const file of ["src/pages/index.astro", "src/pages/404.astro", "src/layouts/SiteLayout.astro"]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /href="\/docs\//, `${file} links to the removed /docs/ routes`);
  }
  const config = readFileSync("astro.config.mjs", "utf8");
  for (const route of ["/docs/", "/docs/reference/cli/", "/docs/getting-started/installation/"]) {
    assert.ok(config.includes(`"${route}": "https://docs.tokensave.dev${route.slice(5)}"`), `missing redirect for ${route}`);
  }
});
