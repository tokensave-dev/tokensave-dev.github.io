import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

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

test("SEO metadata uses the production domain and sitemap is enabled", () => {
  const config = readFileSync("astro.config.mjs", "utf8");
  const layout = readFileSync("src/layouts/SiteLayout.astro", "utf8");
  const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
  const lighthouseScript = readFileSync("scripts/lighthouse.mjs", "utf8");
  assert.match(config, /site:\s*"https:\/\/tokensave\.dev"/);
  assert.match(config, /integrations:\s*\[sitemap\(\)\]/);
  assert.match(layout, /new URL\(Astro\.url\.pathname,\s*"https:\/\/tokensave\.dev"\)/);
  assert.match(layout, /<link rel="canonical" href=\{canonical\} \/>/);
  assert.match(layout, /\{preview && <meta name="robots" content="noindex, nofollow" \/>\}/);
  assert.doesNotMatch(workflow.slice(workflow.indexOf("  accessibility:")), /PUBLIC_DEPLOY_CONTEXT:\s*preview/);
  assert.match(lighthouseScript, /PUBLIC_DEPLOY_CONTEXT === "preview"/);

  const lighthouse = JSON.parse(readFileSync("lighthouserc.json", "utf8"));
  assert.equal(lighthouse.ci.collect.numberOfRuns, 3);
  const assertions = lighthouse.ci.assert.assertions;
  assert.deepEqual(assertions["categories:seo"], ["error", { minScore: 0.95 }]);
  assert.deepEqual(assertions["categories:accessibility"], ["error", { minScore: 0.95 }]);
  assert.deepEqual(assertions["categories:performance"], ["error", { minScore: 0.9 }]);
  assert.deepEqual(assertions["categories:best-practices"], ["error", { minScore: 0.95 }]);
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

test("blog posts have the required front matter", () => {
  const dir = "src/content/blog";
  const posts = readdirSync(dir).filter((name) => name.endsWith(".md"));
  assert.ok(posts.length > 0, "expected at least one blog post");
  for (const name of posts) {
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*\.md$/, `${name}: slug must be lowercase and hyphenated`);
    const source = readFileSync(`${dir}/${name}`, "utf8");
    const frontMatter = source.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
    assert.ok(frontMatter, `${name}: missing front matter`);
    for (const field of ["title", "description", "date"]) {
      assert.match(frontMatter, new RegExp(`^${field}:\\s*\\S`, "m"), `${name}: missing ${field}`);
    }
    assert.match(frontMatter, /^date:\s*\d{4}-\d{2}-\d{2}\s*$/m, `${name}: date must be YYYY-MM-DD`);
    assert.doesNotMatch(source.slice(source.indexOf("\n---\n") + 5), /^# /m, `${name}: use ## headings; the title is the h1`);
  }
});

test("changelog entries cover CLI, plugins and benchmarks with valid structure", () => {
  const dir = "src/content/changelog";
  for (const name of ["cli.md", "plugins.md", "benchmarks.md"]) {
    assert.ok(existsSync(`${dir}/${name}`), `missing ${dir}/${name}`);
    const source = readFileSync(`${dir}/${name}`, "utf8");
    const frontMatter = source.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
    assert.ok(frontMatter, `${name}: missing front matter`);
    for (const field of ["product", "date", "sourceUrl", "order"]) {
      assert.match(frontMatter, new RegExp(`^${field}:\\s*\\S`, "m"), `${name}: missing ${field}`);
    }
    assert.match(frontMatter, /^date:\s*\d{4}-\d{2}-\d{2}\s*$/m, `${name}: date must be YYYY-MM-DD`);
    const body = source.slice(source.indexOf("\n---\n") + 5);
    assert.doesNotMatch(body, /^#{1,2} /m, `${name}: use ### headings; the product name is the h2`);
  }
});

test("general GitHub links lead to the organization while stars and CLI installs point to the CLI", () => {
  const page = readFileSync("src/pages/index.astro", "utf8");
  const layout = readFileSync("src/layouts/SiteLayout.astro", "utf8");
  const community = readFileSync("src/pages/community/index.astro", "utf8");
  assert.ok(page.includes('href="https://github.com/tokensave-dev">View on GitHub</a>'));
  assert.ok(layout.includes('href="https://github.com/tokensave-dev">GitHub</a>'));
  assert.ok(page.includes('href="https://github.com/tokensave-dev/tokensave-cli">leave a star on the CLI repository</a>'));
  assert.ok(community.includes('href={`${gh}/tokensave-cli`}>Star TokenSave on GitHub</a>'));
  assert.ok(page.includes("cargo install --git https://github.com/tokensave-dev/tokensave-cli.git"));
});
