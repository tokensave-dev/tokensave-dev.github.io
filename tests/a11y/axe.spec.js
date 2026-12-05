// axe-core scan of every public page, with the OS colour-scheme preference set
// to dark and to light. Critical and serious violations fail the build;
// moderate and minor ones are attached to the report as annotations.
import { test, expect } from "@playwright/test";
import { BLOCKING_IMPACTS, axe, formatViolations, publicRoutes, stubNetwork } from "./helpers.js";

const routes = publicRoutes();

for (const colorScheme of ["dark", "light"]) {
  test.describe(`axe, prefers-color-scheme: ${colorScheme}`, () => {
    test.use({ colorScheme });
    for (const route of routes) {
      test(`${route}`, async ({ page }, testInfo) => {
        await stubNetwork(page);
        await page.goto(route);
        if (route === "/") await expect(page.locator("#counter-value")).not.toHaveText("Loading…");
        const violations = await axe(page);
        const advisory = violations.filter((v) => !BLOCKING_IMPACTS.has(v.impact));
        if (advisory.length) testInfo.annotations.push({ type: "axe advisory", description: formatViolations(advisory) });
        const blocking = violations.filter((v) => BLOCKING_IMPACTS.has(v.impact));
        expect(blocking, formatViolations(blocking)).toEqual([]);
      });
    }
  });
}
