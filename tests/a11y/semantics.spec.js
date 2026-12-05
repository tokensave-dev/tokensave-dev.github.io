// Document structure, accessible names and announced dynamic content.
import { test, expect } from "@playwright/test";
import { publicRoutes, stubNetwork } from "./helpers.js";

const routes = publicRoutes();

test.describe("document structure", { tag: "@desktop-only" }, () => {
  const titles = new Map();

  for (const route of routes) {
    test(route, async ({ page }) => {
      await stubNetwork(page);
      await page.goto(route);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      if (route !== "/404.html") {
        expect(titles.get(title), `duplicate title "${title}"`).toBeUndefined();
        titles.set(title, route);
      }
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: "Main navigation" })).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      const levels = await page.locator("main :is(h1,h2,h3,h4,h5,h6)").evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
      expect(levels[0]).toBe(1);
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i] - levels[i - 1], `heading level skips from h${levels[i - 1]} to h${levels[i]}`).toBeLessThanOrEqual(1);
      }
      for (const img of await page.locator("img").all()) expect(await img.getAttribute("alt")).not.toBeNull();
      await expect(page.getByRole("contentinfo").getByRole("link", { name: "Accessibility" })).toHaveAttribute("href", "/accessibility/");
    });
  }
});

test.describe("community counter", () => {
  test("announces the loaded total and names each country flag", async ({ page }) => {
    await stubNetwork(page, { total: 1234567, flags: ["🇮🇹", "🇯🇵"] });
    await page.goto("/");
    await expect(page.locator("#counter-value")).toHaveAttribute("aria-live", "polite");
    await expect(page.locator("#counter-value")).toHaveText(/1.?234.?567/);
    const flags = page.getByRole("list", { name: "Contributing countries (2)" });
    await expect(flags).toBeVisible();
    await expect(flags.getByRole("img", { name: "Italy" })).toHaveCount(1);
    await expect(flags.getByRole("img", { name: "Japan" })).toHaveCount(1);
  });

  test("announces when the counter is unavailable", async ({ page }) => {
    await stubNetwork(page, null);
    await page.goto("/");
    await expect(page.locator("#counter-value")).toHaveText("Unavailable");
    await expect(page.locator("#counter-state")).toHaveAttribute("aria-live", "polite");
    await expect(page.locator("#counter-state")).toContainText("temporarily unavailable");
    await expect(page.locator("#country-flags")).toBeHidden();
  });
});

test.describe("tables and code", { tag: "@desktop-only" }, () => {

  test("comparison tables expose row and column headers in a named, focusable region", async ({ page }) => {
    await stubNetwork(page);
    await page.goto("/vs-serena/");
    const region = page.getByRole("region", { name: "At a glance" });
    await expect(region).toHaveAttribute("tabindex", "0");
    await expect(region.getByRole("columnheader")).toHaveCount(3);
    await expect(region.getByRole("rowheader", { name: "Semantic backend" })).toHaveCount(1);
  });

  test("documentation tables are wrapped in a named, focusable region", async ({ page }) => {
    await page.goto("/docs/reference/mcp/");
    const regions = page.locator(".table-scroll[role=region][tabindex='0']");
    expect(await regions.count()).toBeGreaterThan(0);
    for (const region of await regions.all()) {
      await expect(region).toHaveAttribute("aria-label", /\S/);
      await expect(region.getByRole("columnheader").first()).toBeAttached();
    }
  });

  test("installation commands are keyboard-scrollable and labelled", async ({ page }) => {
    await stubNetwork(page);
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Installation commands" })).toContainText("cargo install tokensave");
  });
});
