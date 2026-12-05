import test from "node:test";
import assert from "node:assert/strict";
import { wrapTables } from "../src/lib/accessible-tables.js";

test("tables are wrapped in a named, focusable scroll region with column scopes", () => {
  const html = '<h2 id="x">Flags &amp; options</h2><p>t</p><table><thead><tr><th>Flag</th><th scope="col">Meaning</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>';
  const out = wrapTables(html);
  assert.match(out, /^<h2 id="x">Flags &amp; options<\/h2><p>t<\/p><div class="table-scroll" role="region" tabindex="0" aria-label="Flags &amp; options \(table\)"><table>/);
  assert.match(out, /<th scope="col">Flag<\/th><th scope="col">Meaning<\/th>/);
  assert.match(out, /<\/table><\/div>$/);
});

test("captions name the region and unlabelled tables get a numbered fallback", () => {
  assert.match(wrapTables("<h2>H</h2><table><caption>Cap <em>x</em></caption></table>"), /aria-label="Cap x \(table\)"/);
  assert.match(wrapTables("<table></table><table></table>"), /aria-label="Table 1".*aria-label="Table 2"/s);
});

test("tables under the same heading get distinct region names", () => {
  const out = wrapTables("<h2>Rules</h2><table></table><p>x</p><table></table>");
  assert.match(out, /aria-label="Rules \(table\)".*aria-label="Rules \(table 2\)"/s);
});
