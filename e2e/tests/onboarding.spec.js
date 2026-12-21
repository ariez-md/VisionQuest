import { expect, goto, test, watchErrors } from "./fixtures.js";

/**
 * A brand new account (not the demo template) has to survive its own first
 * paint: no quests, no events, and an empty events carousel that still offers a
 * way forward.
 */
test("a new account lands on an honest empty dashboard", async ({ page }) => {
  const errors = watchErrors(page);
  const stamp = Date.now();

  await goto(page, "/register");
  await page.getByLabel("First name").fill("Avery");
  await page.getByLabel("Last name").fill("Stone");
  await page.getByLabel("Email").fill(`avery.${stamp}@example.com`);
  await page.locator("#password").fill("testing123");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/dashboard");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(700);

  expect(await page.title()).toBe("Dashboard | VisionQuest");

  // The starter quest shows up as something coming up, not as a fake today.
  const coming = page.getByRole("region", { name: "Coming up" });
  await expect(coming).toBeVisible();
  await expect(coming).toContainText("Clean and organize desk");

  // The empty events card fills the carousel and opens the event dialog.
  const emptyEvents = page.getByRole("button", { name: /Nothing planned yet/ });
  await expect(emptyEvents).toHaveCount(1);
  const widths = await emptyEvents.evaluate((el) => ({
    card: el.getBoundingClientRect().width,
    row: el.parentElement.getBoundingClientRect().width,
  }));
  expect(Math.abs(widths.card - widths.row)).toBeLessThan(4);

  await emptyEvents.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(/new event|add event|plan/i);
  await page.keyboard.press("Escape");

  await expect(page.locator("h1")).toHaveCount(1);
  expect(errors).toEqual([]);
});
