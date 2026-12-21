import { expect, horizontalOverflow, test } from "./fixtures.js";

const ROUTES = ["/", "/login", "/register", "/forgot-password", "/dashboard", "/quests", "/events", "/profile"];

const VIEWPORTS = [
  { name: "small phone", width: 320, height: 640, rootFont: null },
  { name: "phone, large text", width: 320, height: 640, rootFont: 24 },
  { name: "phone", width: 390, height: 844, rootFont: 20 },
  { name: "tablet", width: 768, height: 1024, rootFont: null },
  { name: "desktop", width: 1440, height: 900, rootFont: null },
];

/**
 * Reflow: the layout has to survive a 320px screen and a browser whose default
 * font size the user raised. Nothing may scroll sideways.
 */
for (const viewport of VIEWPORTS) {
  test(`no horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      if (viewport.rootFont) {
        await page.addStyleTag({ content: `html{font-size:${viewport.rootFont}px}` });
        await page.waitForTimeout(250);
      }
      const overflow = await horizontalOverflow(page);
      expect(overflow, `${route} at ${viewport.width}px`).toBeLessThanOrEqual(1);
    }
  });
}
