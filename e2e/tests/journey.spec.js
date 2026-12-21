import { expect, goto, test, watchErrors } from "./fixtures.js";

test("a visitor can go from the landing page to a completed quest", async ({ page }) => {
  const errors = watchErrors(page);

  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("Vision");

  await page.getByRole("link", { name: /log in/i }).click();
  await page.waitForURL("**/login");

  await page.getByRole("button", { name: /Try the demo|Open the demo account/i }).first().click();
  await page.waitForURL("**/dashboard", { timeout: 30_000 });
  await page.waitForTimeout(1200);
  expect(page.url()).toContain("/dashboard");
  expect((await page.locator("h1").innerText()).length).toBeGreaterThan(1);

  // Completing a quest from the journey card keeps the card mounted.
  const questRows = page.locator("main button[aria-pressed]");
  expect(await questRows.count()).toBeGreaterThan(0);
  await questRows.first().click();
  await page.waitForTimeout(2500);
  await expect(page.locator("main")).toBeVisible();
  await expect(page.getByRole("region", { name: "Journey progress" })).toBeVisible();

  // Quests: five filters, pressed state, and a new quest through the dialog.
  await goto(page, "/quests");
  const filterGroup = page.locator('[aria-label="Filter quests"]').first();
  await expect(filterGroup.locator("button")).toHaveCount(5);
  const filterLabels = (await filterGroup.locator("button").allInnerTexts()).map((s) => s.trim());
  expect(filterLabels).toEqual(["All", "Daily", "Weekly", "One-time", "Habits"]);

  const filterButtons = filterGroup.locator("button");
  await filterButtons.nth(3).click();
  await expect(filterButtons.nth(3)).toHaveAttribute("aria-pressed", "true");
  await filterButtons.first().click();

  await page.getByRole("button", { name: /^Add quest$/ }).first().click();
  const dialog = page.locator('[role="dialog"]').first();
  await expect(dialog).toBeVisible();
  await dialog.locator("input").first().fill("Audit quest 101");
  await dialog.getByRole("button", { name: /create|save|add/i }).last().click();
  await expect(page.locator("main")).toContainText("Audit quest 101");
  await expect(dialog).toBeHidden();

  // Events: create one through the dialog.
  await goto(page, "/events");
  await page.getByRole("button", { name: /add event/i }).first().click();
  const eventDialog = page.locator('[role="dialog"]').first();
  await eventDialog.locator("input").first().fill("Audit event");
  await eventDialog.getByRole("button", { name: /create|save|add/i }).last().click();
  await expect(page.locator("main")).toContainText("Audit event");

  // Profile: a badge flips open and collapses on Escape.
  await goto(page, "/profile");
  const badge = page.locator("button[data-badge-hex]").first();
  await badge.click();
  await expect(badge).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(badge).toHaveAttribute("aria-expanded", "false");

  // Command palette, then a 404.
  await page.keyboard.press("Control+k");
  await expect(page.locator('[role="dialog"]').first()).toBeVisible();
  await page.keyboard.press("Escape");

  await goto(page, "/does-not-exist");
  expect((await page.locator("main").first().innerText()).length).toBeGreaterThan(10);

  expect(errors).toEqual([]);
});
