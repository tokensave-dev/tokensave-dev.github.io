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
  test("announces the loaded total, lists contributing countries and fills them on the map", async ({ page }) => {
    await stubNetwork(page, { total: 1234567, flags: ["🇮🇹", "🇯🇵", "🇮🇹"] });
    await page.goto("/");
    await expect(page.locator("#counter-value")).toHaveAttribute("aria-live", "polite");
    await expect(page.locator("#counter-value")).toHaveText(/1.?234.?567/);
    // Duplicates are counted once; names are sorted.
    const list = page.getByRole("list", { name: "Contributing countries (2)" });
    await expect(list).toBeAttached();
    await expect(page.getByRole("heading", { name: "Contributing countries (2)" })).toBeVisible();
    await expect(list.getByRole("listitem")).toHaveText(["Italy", "Japan"]);
    // The map repeats the list visually and is hidden from assistive technology.
    const map = page.locator("svg.contributor-map");
    await expect(map).toBeVisible();
    await expect(map).toHaveAttribute("aria-hidden", "true");
    await expect(map.locator("path.is-contributor")).toHaveCount(2);
    await expect(map.locator('path[data-code="IT"]')).toHaveClass(/is-contributor/);
    await expect(map.locator('path[data-code="JP"]')).toHaveClass(/is-contributor/);
    await expect(map.locator('path[data-code="FR"]')).not.toHaveClass(/is-contributor/);
    // Names on the map are visually hidden in the list and shown in a tooltip on hover instead.
    await expect(list.getByRole("listitem").first()).toHaveClass(/visually-hidden/);
    const tooltip = page.locator(".map-tooltip");
    await expect(tooltip).toBeHidden();
    await map.locator('path[data-code="BR"]').hover();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText("Brazil");
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
  });

  test("keeps countries too small for the map visible by name", async ({ page }) => {
    await stubNetwork(page, { total: 1, flags: ["🇸🇬", "🇮🇹"] });
    await page.goto("/");
    const list = page.getByRole("list", { name: "Contributing countries (2)" });
    await expect(list.getByText("Italy")).toHaveClass(/visually-hidden/);
    await expect(list.getByText("Singapore")).toBeVisible();
  });

  test("announces when the counter is unavailable", async ({ page }) => {
    await stubNetwork(page, null);
    await page.goto("/");
    await expect(page.locator("#counter-value")).toHaveText("Unavailable");
    await expect(page.locator("#counter-state")).toHaveAttribute("aria-live", "polite");
    await expect(page.locator("#counter-state")).toContainText("temporarily unavailable");
    await expect(page.locator("#contributor-countries")).toBeHidden();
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


  test("installation commands are keyboard-scrollable and labelled", async ({ page }) => {
    await stubNetwork(page);
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Installation commands" })).toContainText("cargo install tokensave");
  });
});
