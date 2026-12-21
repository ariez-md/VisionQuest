import { test as base, expect } from "@playwright/test";

/**
 * Every test gets a private, freshly seeded demo account.
 *
 * POST /api/auth/demo clones the demo template into a new user, which means a
 * test can complete quests, create things, and delete things without any other
 * test noticing. The session cookie is handed to Playwright as storage state.
 */
export const test = base.extend({
  storageState: async ({ baseURL, playwright }, use) => {
    const request = await playwright.request.newContext({ baseURL });
    const response = await request.post("/api/auth/demo");
    if (!response.ok()) {
      throw new Error(`Demo login failed: ${response.status()} ${await response.text()}`);
    }
    const state = await request.storageState();
    await request.dispose();
    await use(state);
  },
});

export { expect };

/** Console and page errors collected while a test runs. */
export function watchErrors(page) {
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 200));
  });
  page.on("pageerror", (error) => errors.push(`PAGEERROR ${String(error).slice(0, 200)}`));
  return errors;
}

/** Horizontal page overflow in CSS pixels; anything above 1 is a broken layout. */
export function horizontalOverflow(page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
}

/** Open a route and wait until React has painted and settled. */
export async function goto(page, route) {
  await page.goto(route, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
}
