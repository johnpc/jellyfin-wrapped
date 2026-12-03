import { expect, type Page } from "@playwright/test";
import { NOW } from "../fixtures/fake-jellyfin/clock.mjs";
import { format, subMonths } from "date-fns";
import { Then, firstPlay } from "./fixtures";

// The tick labels along the bottom of the Daily Activity chart.
const dailyAxis = (page: Page) =>
  page
    .locator("h3:has-text('Daily Activity') + svg > g > g")
    .first()
    .locator(".tick text");

const labels = async (page: Page) => {
  await expect(dailyAxis(page).first()).toBeVisible();
  return dailyAxis(page).allTextContents();
};

Then("the daily chart's axis shows months and years", async ({ page }) => {
  const found = await labels(page);
  expect(found.length).toBeGreaterThanOrEqual(2);
  for (const label of found) expect(label).toMatch(/^[A-Z][a-z]{2} \d{4}$/);
});

Then(
  "the daily chart's axis runs through last month from its first day",
  async ({ page }) => {
    const month = format(subMonths(NOW, 1), "MMM");
    // The chart redraws when the new timeframe's data arrives.
    await expect(dailyAxis(page).first()).toHaveText(`${month} 1`);
    for (const label of await labels(page)) {
      expect(label).toMatch(new RegExp(`^${month} \\d{1,2}$`));
    }
  }
);

Then("the daily chart's axis starts at my first play", async ({ page }) => {
  const first = firstPlay();
  // The chart redraws when the new timeframe's data arrives.
  await expect(dailyAxis(page).first()).toHaveText(format(first, "MMM yyyy"));
});
