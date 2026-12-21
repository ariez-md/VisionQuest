import AxeBuilder from "@axe-core/playwright";

import { expect, goto, test } from "./fixtures.js";

const ROUTES = ["/", "/login", "/register", "/forgot-password", "/dashboard", "/quests", "/events", "/profile"];

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/**
 * Automated accessibility pass over every page at three widths.
 *
 * Gradients are reported by axe as "incomplete" rather than violations, so a
 * clean violations list here is a real signal: the gilded buttons that confuse
 * naive contrast samplers never show up as failures.
 */
for (const viewport of VIEWPORTS) {
  test.describe(`accessibility at ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const route of ROUTES) {
      test(`${route} has no accessibility violations`, async ({ page }) => {
        await goto(page, route);
        await page.waitForTimeout(400);

        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();

        const report = results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.map((node) => node.target.join(" ")),
        }));
        expect(report, `${route} at ${viewport.width}px`).toEqual([]);
      });
    }
  });
}
