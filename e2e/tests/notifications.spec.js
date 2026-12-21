import { expect, goto, test } from "./fixtures.js";

/**
 * Notifications must go somewhere useful. These tests follow the deep links
 * from the bell to the quest or event they refer to, and check that the target
 * is visibly marked instead of silently scrolled past.
 */
test("a notification opens the quest it is about", async ({ page }) => {
  await goto(page, "/dashboard");

  await page.locator('button[aria-label^="Notifications"]:visible').click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();

  const overdue = dialog.getByRole("button", { name: /Renew gym membership/ });
  await expect(overdue).toHaveCount(1);
  await overdue.click();

  await page.waitForURL(/\/quests\?quest=/);
  const questId = new URL(page.url()).searchParams.get("quest");
  expect(questId).toBeTruthy();
  await expect(page).toHaveTitle("Quests | VisionQuest");

  const target = page.locator(`#quest-${questId}`);
  await expect(target).toBeVisible();
  await expect(target).toHaveClass(/ring-2/);
});

test("a notification opens the event it is about", async ({ page }) => {
  await goto(page, "/dashboard");

  await page.locator('button[aria-label^="Notifications"]:visible').click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();

  const eventButton = dialog.getByRole("button", { name: /Design sprint/ }).first();
  await expect(eventButton).toHaveCount(1);
  await eventButton.click();

  await page.waitForURL(/\/events\?event=/);
  const eventId = new URL(page.url()).searchParams.get("event");
  expect(eventId).toBeTruthy();
  await expect(page).toHaveTitle("Events | VisionQuest");

  const target = page.locator(`#event-${eventId}`);
  await expect(target).toBeVisible();
  await expect(target).toHaveClass(/ring-2/);
});

test("coming up links to future quests without duplicating today", async ({ page }) => {
  await goto(page, "/dashboard");
  await page.waitForTimeout(600);

  const coming = page.getByRole("region", { name: "Coming up" });
  await expect(coming).toBeVisible();
  const comingText = (await coming.innerText()).replace(/\s+/g, " ");
  for (const title of ["Rehearse the defense", "Pack for the coast", "Buy train tickets"]) {
    expect(comingText).toContain(title);
  }

  const todayText = (
    await page.locator("section:has(h2:text('Today’s quests')) button.group").allInnerTexts()
  ).join(" | ");
  expect(todayText).not.toMatch(/Rehearse the defense|Pack for the coast|Buy train tickets/);

  await coming.getByRole("link", { name: /Rehearse the defense/ }).click();
  await page.waitForURL(/\/quests\?quest=/);
  const questId = new URL(page.url()).searchParams.get("quest");
  await expect(page.locator(`#quest-${questId}`)).toHaveClass(/ring-2/);
});

test("every route publishes its own title", async ({ page }) => {
  await goto(page, "/dashboard");
  await page.locator('button[aria-label^="Notifications"]:visible').click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: /Design sprint/ }).first().click();
  await page.waitForURL(/\/events\?event=/);
  const eventId = new URL(page.url()).searchParams.get("event");

  const routes = [
    ["/profile", "Profile | VisionQuest"],
    ["/login", "Log in | VisionQuest"],
    ["/register", "Create account | VisionQuest"],
    ["/forgot-password", "Reset password | VisionQuest"],
    ["/nope", "Page not found | VisionQuest"],
    [`/events/${eventId}/album`, "Event album | VisionQuest"],
  ];
  for (const [route, title] of routes) {
    await goto(page, route);
    await expect(page, route).toHaveTitle(title);
  }
});
