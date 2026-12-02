import { expect, type Page } from "@playwright/test";
import { format, getDaysInMonth, subMonths } from "date-fns";
import { When, Then, firstPlay } from "./fixtures";
import { NOW } from "../fixtures/fake-jellyfin/clock.mjs";

const lastYear = () => String(NOW.getFullYear() - 1);

/** The earliest year on offer. The fake Jellyfin's plays are all more recent. */
When("I choose the oldest year", async ({ page }) => {
  const selector = page.getByTestId("side-nav").getByTestId("timeframe");
  const year = String(NOW.getFullYear() - 3);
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
  const days = getDaysInMonth(subMonths(NOW, 1));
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

const sideSelector = (page: Page) =>
  page.getByTestId("side-nav").getByTestId("timeframe");

Then("the selector says it runs since my first play", async ({ page }) => {
  await expect(sideSelector(page).locator("small")).toHaveText(
    `Since ${format(firstPlay(), "MMM yyyy")}`
  );
});

Then(
  "the selector says my history starts at my first play",
  async ({ page }) => {
    await expect(sideSelector(page)).toContainText(
      `History starts ${format(firstPlay(), "MMM d, yyyy")}`
    );
  }
);

Then(
  "the selector does not mention when my history starts",
  async ({ page }) => {
    await expect(sideSelector(page).locator("span").first()).toHaveText(
      "All Time"
    );
    await expect(sideSelector(page)).not.toContainText("History starts");
  }
);

Then("the calendar starts in the year of my first play", async ({ page }) => {
  const years = page.locator("svg text").filter({ hasText: /^\d{4}$/ });
  const first = firstPlay().getFullYear();
  await expect(years.first()).toHaveText(String(first));
  await expect(years).toHaveText(
    Array.from({ length: NOW.getFullYear() - first + 1 }, (_, i) =>
      String(first + i)
    )
  );
});
