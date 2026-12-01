import { expect } from "@playwright/test";
import { getDaysInMonth, subMonths } from "date-fns";
import { When, Then } from "./fixtures";
import { moviesWatchedLastMonth } from "./lastMonthMovies";

const lastYear = () => String(new Date().getFullYear() - 1);

/** The earliest year on offer. The fake Jellyfin's plays are all more recent. */
When("I choose the oldest year", async ({ page }) => {
  const selector = page.getByTestId("side-nav").getByTestId("timeframe");
  const year = String(new Date().getFullYear() - 3);
  await selector.getByRole("button").click();
  await selector.getByRole("option", { name: year }).click();
  await expect(selector.locator("span").first()).toHaveText(year);
});

Then("the calendar marks only days from last month", async ({ page }) => {
  // A day with plays is a square in one of the activity colours.
  const marked = () =>
    page.locator("svg rect").evaluateAll((rects) => {
      const activity = [
        "rgb(97, 205, 187)",
        "rgb(151, 227, 213)",
        "rgb(232, 193, 160)",
        "rgb(244, 117, 96)",
      ];
      return rects.filter((r) => activity.includes(getComputedStyle(r).fill))
        .length;
    });
  const days = getDaysInMonth(subMonths(new Date(), 1));
  await expect.poll(marked).toBeGreaterThan(0);
  await expect.poll(marked).toBeLessThanOrEqual(days);
});

/** The whole of last year, which the fake Jellyfin has plays in. */
When("I choose last year", async ({ page }) => {
  const selector = page.getByTestId("side-nav").getByTestId("timeframe");
  await selector.getByRole("button").click();
  // Its name is the year alone; "Last 12 Months" also mentions it in its dates.
  await selector
    .getByRole("option")
    .filter({ has: page.locator(`span:text-is("${lastYear()}")`) })
    .click();
  await expect(selector.locator("span").first()).toHaveText(lastYear());
});

Then("the calendar shows only last year", async ({ page }) => {
  const years = page.locator("svg text").filter({ hasText: /^\d{4}$/ });
  await expect(years.first()).toBeVisible();
  await expect(years).toHaveText([lastYear()]);
});

Then(
  "the page heading counts the movies watched last month",
  async ({ page }) => {
    const count = moviesWatchedLastMonth();
    expect(count).toBeGreaterThan(0);
    await expect(page.getByRole("heading", { level: 1 }).first()).toContainText(
      `You Watched ${count} Movie`
    );
  }
);
