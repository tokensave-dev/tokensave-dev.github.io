// Keyboard access: skip links, complete tab order without traps, and a
// visible focus indicator on every tab stop.
import { test, expect } from "@playwright/test";
import { stubNetwork } from "./helpers.js";

const pages = ["/", "/vs/", "/vs-serena/", "/vs-graphify/", "/benchmarks/", "/community/", "/screenshots/", "/accessibility/", "/404.html"];

test.beforeEach(async ({ page }) => stubNetwork(page));

test("skip link is the first tab stop, is visible on focus and moves focus to main", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.locator("a.skip");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await expect(skip).toHaveAccessibleName("Skip to main content");
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
  await page.keyboard.press("Tab");
  // The next tab stop is inside main, not back in the header.
  expect(await page.evaluate(() => document.querySelector("main").contains(document.activeElement))).toBe(true);
});

for (const route of pages) {
  test(`every tab stop on ${route} is reachable, visibly focused and not trapped`, async ({ page }) => {
    await page.goto(route);
    const expected = await page.evaluate(() => {
      const selector = "a[href], button, input, select, textarea, summary, video[controls], audio[controls], [tabindex]:not([tabindex='-1'])";
      const els = [...document.querySelectorAll(selector)].filter((el) => {
        if (el.closest("[hidden], [inert]") || el.disabled) return false;
        // Chromium can report non-empty client rects for descendants of a closed
        // details element even though they are not in its sequential focus order.
        // Its first direct summary is the only reachable part while closed.
        for (let details = el.closest("details:not([open])"); details; details = details.parentElement?.closest("details:not([open])")) {
          const summary = details.querySelector(":scope > summary");
          if (!summary?.contains(el)) return false;
        }
        const style = getComputedStyle(el);
        return style.visibility !== "hidden" && style.display !== "none" && el.getClientRects().length > 0 || el.classList.contains("skip");
      });
      els.forEach((el, i) => { el.dataset.a11yStop = String(i); });
      return els.length;
    });
    expect(expected).toBeGreaterThan(0);
    const seen = new Set();
    let previous = null;
    // Native media controls (play, volume, captions, fullscreen…) are tab stops inside the
    // element's shadow tree, so document.activeElement stays on the <video> for several presses.
    const mediaControlStops = 10;
    let insideMedia = 0;
    for (let i = 0; i < expected + 2 + mediaControlStops && seen.size < expected; i++) {
      await page.keyboard.press("Tab");
      const stop = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const outline = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
        const shadow = style.boxShadow && style.boxShadow !== "none";
        return { id: el.dataset.a11yStop ?? null, tag: el.tagName, text: (el.textContent ?? "").trim().slice(0, 40), visible: outline || shadow };
      });
      if (!stop) break;
      expect(stop.id, `focus landed on an unexpected element <${stop.tag}> "${stop.text}"`).not.toBeNull();
      const media = stop.tag === "VIDEO" || stop.tag === "AUDIO";
      insideMedia = media && stop.id === previous ? insideMedia + 1 : 0;
      if (!media || insideMedia === 0) expect(stop.id, `keyboard trap at <${stop.tag}> "${stop.text}"`).not.toBe(previous);
      expect(insideMedia, `keyboard trap inside the controls of <${stop.tag}>`).toBeLessThan(mediaControlStops);
      expect(stop.visible, `no visible focus indicator on <${stop.tag}> "${stop.text}"`).toBe(true);
      seen.add(stop.id);
      previous = stop.id;
    }
    expect(seen.size).toBe(expected);
  });
}

test("bleeding-edge installation disclosure supports keyboard navigation", async ({ page }) => {
  await page.goto("/");
  const details = page.locator("details").filter({ hasText: "Install the bleeding-edge development build" });
  const summary = details.locator("summary");
  await expect(details).not.toHaveAttribute("open", "");

  // The generic tab-order test checks reachability of the closed summary.
  // Exercise the initially hidden content separately by opening it with Enter.
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(details).toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  const commands = [
    details.getByRole("region", { name: "Development CLI installation command" }),
    details.getByRole("region", { name: "Optional TUI executable installation command" }),
  ];
  const stops = [
    details.getByRole("link", { name: "CLI", exact: true }),
    details.getByRole("link", { name: "Core", exact: true }),
    details.getByRole("link", { name: "MCP", exact: true }),
    ...commands,
  ];
  for (const stop of stops) {
    await page.keyboard.press("Tab");
    await expect(stop).toBeFocused();
    expect(await stop.evaluate((el) => {
      const style = getComputedStyle(el);
      return (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2) ||
        (style.boxShadow && style.boxShadow !== "none");
    })).toBeTruthy();
  }
  for (const command of commands) {
    await expect(command).toHaveAttribute("tabindex", "0");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

  // Shift+Tab moves through both code regions and back to the summary.
  for (const stop of [...stops.slice(0, -1)].reverse().concat(summary)) {
    await page.keyboard.press("Shift+Tab");
    await expect(stop).toBeFocused();
  }
  await page.keyboard.press("Space");
  await expect(details).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
});

test("main navigation marks the current page and section", async ({ page }) => {
  await page.goto("/benchmarks/");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Benchmarks" })).toHaveAttribute("aria-current", "page");
  await page.goto("/vs-serena/");
  await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Compare" })).toHaveAttribute("aria-current", "true");
});

test("theme toggle follows the system theme until a choice is made", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  // Sun icon in the dark theme: the button switches to light.
  const toggle = page.getByRole("button", { name: "Switch to light theme" });
  await expect(page.locator(".theme-toggle-sun")).toBeVisible();
  await expect(page.locator(".theme-toggle-moon")).toBeHidden();
  await toggle.click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".theme-toggle-moon")).toBeVisible();
  // The choice survives a reload and overrides the system theme.
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  // Switching back to the system theme clears the saved choice, so the page follows the system again.
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => document.cookie)).not.toContain("tokensave-theme");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("theme toggle moves a choice saved by the old localStorage toggle into the cookie", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("tokensave-theme", "light"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => localStorage.getItem("tokensave-theme"))).toBeNull();
  expect(await page.evaluate(() => document.cookie)).toContain("tokensave-theme=light");
});

// tokensave.dev and docs.tokensave.dev load the same ThemeInit.astro and ThemeToggle.astro.
// Serve this build under both real hosts so the cookie is shared the way it is in production.
test("theme choice is shared with docs.tokensave.dev in both directions @desktop-only", async ({ page, baseURL }) => {
  await page.context().route(/^https:\/\/(docs\.)?tokensave\.dev\//, async (route) => {
    const { pathname, search } = new URL(route.request().url());
    route.fulfill({ response: await page.request.fetch(new URL(pathname + search, baseURL).href) });
  });
  await page.emulateMedia({ colorScheme: "dark" });
  const html = page.locator("html");

  // Website to docs.
  await page.goto("https://tokensave.dev/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.goto("https://docs.tokensave.dev/");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");

  // Docs to website, also when the website page comes back from the back/forward cache.
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.goBack();
  await expect(page).toHaveURL("https://tokensave.dev/");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.goForward();
  await expect(html).toHaveAttribute("data-theme", "light");

  const cookies = await page.context().cookies("https://docs.tokensave.dev/");
  expect(cookies).toEqual([expect.objectContaining({ name: "tokensave-theme", value: "light", domain: ".tokensave.dev", secure: true })]);
});
