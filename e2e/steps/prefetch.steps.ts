import { expect } from "@playwright/test";
import { Then } from "./fixtures";

// Called while the finished loading screen is still showing.
Then(
  "the first two pages open without asking for more data",
  async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/api/playback-report")) {
        asked.push(request.postData() ?? request.url());
      }
    });
    const heading = page.getByRole("heading", { level: 1 }).first();
    await expect(page).toHaveURL(/\/TopTen$/);
    await expect(heading).toContainText("Your Top 10");
    await page
      .getByTestId("story-nav")
      .getByRole("button", { name: "Next", exact: true })
      .click();
    await expect(heading).toContainText("Where It Started");
    expect(asked).toEqual([]);
  }
);
