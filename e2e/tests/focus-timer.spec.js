import { expect, goto, test } from "./fixtures.js";

/**
 * The focus timer lives in a dialog, so the interesting part is what happens
 * when the dialog closes: the session keeps running, announces completion, and
 * reopens in the same state.
 */
test("a focus session survives closing its dialog", async ({ page }) => {
  await goto(page, "/quests");

  await page.evaluate(() => {
    localStorage.setItem("vq-focus-custom", JSON.stringify({ hours: 0, minutes: 0, seconds: 2 }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  const timerButton = page.locator('button[aria-label^="Start a focus session for"]').first();
  const label = await timerButton.getAttribute("aria-label");
  expect(label).toBeTruthy();
  await timerButton.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Custom" }).click();
  await dialog.getByRole("button", { name: "Begin" }).click();
  await page.waitForTimeout(300);

  const clock = dialog.locator('[aria-label$="remaining"]');
  await expect(clock).toHaveCount(1);

  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("Focus session complete", { exact: true }).first()).toBeVisible({
    timeout: 8000,
  });

  await page.locator(`button[aria-label="${label}"]`).click();
  const reopened = page.getByRole("dialog");
  await expect(reopened).toBeVisible();
  await expect(reopened).toContainText(/TIME’S UP/i);
  await expect(reopened.locator('[aria-label$="remaining"]')).toHaveAttribute(
    "aria-label",
    "00:00 remaining"
  );
  await expect(
    reopened.locator('[role="status"]').filter({ hasText: "Focus session complete." })
  ).toHaveCount(1);

  await reopened.getByRole("button", { name: "Close" }).click();
  await expect(reopened).toBeHidden();
});
