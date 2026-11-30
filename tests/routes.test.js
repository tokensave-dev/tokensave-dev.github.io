import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("legacy comparison hub and all eight public comparison routes are preserved", () => {
  const routes = [
    "vs", "vs-serena", "vs-code-review-graph", "vs-graphify", "vs-codegraph",
    "vs-leanctx", "vs-token-savior", "vs-graperoot", "vs-openwolf",
  ];
  for (const route of routes) {
    assert.ok(existsSync(`public/${route}/index.html`), `missing /${route}`);
  }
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
