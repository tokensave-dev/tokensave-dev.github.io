// Reflow at 320 CSS px, 200% text, text-spacing overrides, landscape
// orientation and reduced motion.
import { test, expect } from "@playwright/test";
import { publicRoutes, stubNetwork } from "./helpers.js";

const routes = publicRoutes();
const horizontalOverflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Viewport-specific checks set their own viewport, so they run once, in the
// desktop project (the mobile project excludes @desktop-only).
test.describe("layout", { tag: "@desktop-only" }, () => {
  test.beforeEach(async ({ page }) => stubNetwork(page));

  test.describe("reflow at 320 CSS pixels (WCAG 1.4.10)", () => {
    test.use({ viewport: { width: 320, height: 640 } });
    for (const route of routes) {
      test(route, async ({ page }) => {
        await page.goto(route);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
        for (const link of await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link").all()) {
          await expect(link).toBeVisible();
        }
      });
    }
  });

  test.describe("200% text size and WCAG 1.4.12 text spacing", () => {
    test.use({ viewport: { width: 1280, height: 800 } });
    for (const route of routes) {
      test(route, async ({ page }) => {
        await page.goto(route);
        await page.addStyleTag({ content: "html { font-size: 200% !important }" });
        expect(await horizontalOverflow(page), "200% text").toBeLessThanOrEqual(0);
        await page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }" });
        expect(await horizontalOverflow(page), "text spacing").toBeLessThanOrEqual(0);
        await expect(page.locator("h1").first()).toBeVisible();
      });
    }
  });

  test.describe("landscape phone orientation", () => {
    test.use({ viewport: { width: 740, height: 360 } });
    for (const route of ["/", "/vs-graphify/", "/docs/reference/cli/"]) {
      test(route, async ({ page }) => {
        await page.goto(route);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
        // Content is reachable by scrolling; nothing fixed covers it.
        await page.locator("h1").first().scrollIntoViewIfNeeded();
        await expect(page.locator("h1").first()).toBeInViewport();
      });
    }
  });
});

test.describe("prefers-reduced-motion", () => {
  test.beforeEach(async ({ page }) => stubNetwork(page));

  test("transitions are disabled when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/vs/");
    const duration = await page.locator(".vs-card").first().evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeLessThanOrEqual(0.001);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  });

  test("transitions still run without the preference", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/vs/");
    const duration = await page.locator(".vs-card").first().evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(duration).toBeGreaterThan(0.1);
  });
});
