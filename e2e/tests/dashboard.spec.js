import { expect, goto, test, watchErrors } from "./fixtures.js";

/**
 * The dashboard's job is to answer "what do I do next". These assertions pin
 * the hierarchy that was deliberately built: one heading, one highlighted
 * quest, one "Next up", and the journey reduced to context.
 */
test.describe("dashboard hierarchy", () => {
  test.beforeEach(async ({ page }) => {
    await goto(page, "/dashboard");
    await page.waitForTimeout(600);
  });

  test("leads with the week's quests, not the journey", async ({ page }) => {
    const errors = watchErrors(page);
    const card = page.getByRole("region", { name: "Journey progress" });

    const greetingSize = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.querySelector("main h1 span:last-child")).fontSize)
    );
    expect(greetingSize).toBeLessThanOrEqual(44);

    const cardHeight = await card.evaluate((el) => el.getBoundingClientRect().height);
    expect(cardHeight).toBeLessThan(560);

    const rows = card.locator("div.px-2 > button");
    expect(await rows.count()).toBe(3);

    // Exactly one quest is visibly the next action.
    const highlighted = await rows.evaluateAll((nodes) =>
      nodes.map((node) => /border-\[#E9B84A\]\/25/.test(node.className))
    );
    expect(highlighted.filter(Boolean)).toHaveLength(1);
    expect(highlighted[0]).toBe(true);

    await expect(card.getByText("Next up", { exact: true })).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test("has a single heading and quiet supporting sections", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);

    const sectionSizes = await page.evaluate(() => {
      const week = document.querySelector("#week-heading");
      const events = [...document.querySelectorAll("h2")].find((node) =>
        /Upcoming events/i.test(node.textContent)
      );
      return {
        week: week ? parseFloat(getComputedStyle(week).fontSize) : 0,
        events: events ? parseFloat(getComputedStyle(events).fontSize) : 0,
      };
    });
    expect(sectionSizes.week).toBeGreaterThan(0);
    expect(sectionSizes.week).toBeLessThanOrEqual(16);
    expect(sectionSizes.events).toBeGreaterThan(0);
    expect(sectionSizes.events).toBeLessThanOrEqual(16);
  });

  test("the streak chip carries the streak and opens its dialog", async ({ page }) => {
    const card = page.getByRole("region", { name: "Journey progress" });
    const chip = card.getByRole("button", { name: /Open streak details/ });

    await expect(chip).toHaveCount(1);
    await expect(chip).toHaveAttribute("aria-label", /\d+d streak/);
    await expect(chip).toHaveAttribute("aria-label", /×/);

    await chip.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog")).toContainText(/streak|day/i);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("fits a phone without overflow or shrunken controls", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(600);

    const card = page.getByRole("region", { name: "Journey progress" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);

    const chip = card.getByRole("button", { name: /Open streak details/ });
    const box = await chip.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);

    const cardHeight = await card.evaluate((el) => el.getBoundingClientRect().height);
    expect(cardHeight).toBeLessThan(620);

    const smallControls = await card.evaluate((el) =>
      [...el.querySelectorAll("button")]
        .map((button) => button.getBoundingClientRect().height)
        .filter((height) => height > 0 && height < 44)
    );
    for (const height of smallControls) expect(height).toBeGreaterThanOrEqual(36);
  });
});
