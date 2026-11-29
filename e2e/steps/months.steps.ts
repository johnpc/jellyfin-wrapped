import { expect } from "@playwright/test";
import { format, subMonths } from "date-fns";
import { Given, Then } from "./fixtures";

// Fixed mid-month, so this month is never complete. Takes effect from the next page load.
Given("today is the 15th of the month", async ({ page }) => {
  const now = new Date();
  await page.clock.setFixedTime(
    new Date(now.getFullYear(), now.getMonth(), 15, 12)
  );
});

Then("only whole months have a show", async ({ page }) => {
  const month = (ago: number) =>
    page.getByText(format(subMonths(new Date(), ago), "MMMM yyyy"), {
      exact: true,
    });
  await expect(month(1)).toBeVisible();
  // This month, and the one the last twelve months start part way through.
  await expect(month(0)).toHaveCount(0);
  await expect(month(12)).toHaveCount(0);
});
