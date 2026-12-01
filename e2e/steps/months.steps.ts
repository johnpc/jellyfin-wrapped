import { expect } from "@playwright/test";
import { NOW } from "../fixtures/fake-jellyfin/clock.mjs";
import { format, subMonths } from "date-fns";
import { Given, Then } from "./fixtures";

// Fixed mid-month, so this month is never complete. Takes effect from the next page load.
Given("today is the 15th of the month", async ({ page }) => {
  await page.clock.setSystemTime(
    new Date(NOW.getFullYear(), NOW.getMonth(), 15, 12)
  );
});

Then("only whole months have a show", async ({ page }) => {
  const month = (ago: number) =>
    page.getByText(format(subMonths(NOW, ago), "MMMM yyyy"), {
      exact: true,
    });
  await expect(month(1)).toBeVisible();
  // This month, and the one the last twelve months start part way through.
  await expect(month(0)).toHaveCount(0);
  await expect(month(12)).toHaveCount(0);
});
