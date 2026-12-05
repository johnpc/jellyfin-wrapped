import { expect, type Page } from "@playwright/test";
import { format, startOfMonth, subMonths } from "date-fns";
import { Given, When, Then } from "./fixtures";
import { NOW } from "../fixtures/fake-jellyfin/clock.mjs";

const STORY_NAMES = [
  "Top 10",
  "First Watched",
  "Movies",
  "TV Shows",
  "Music",
  "Music Videos",
  "Favorite Actors",
  "Favorite Directors",
  "Genres",
  "Live TV",
  "Critically Acclaimed",
  "Oldest Movie",
  "Oldest Show",
  "New This Year",
  "Holiday Watching",
  "Minutes Per Day",
  "Show of the Month",
  "Unfinished Shows",
  "Device Stats",
  "Activity Calendar",
  "Summary",
];

When("I open the side navigation", async ({ page }) => {
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "true"
  );
});

Then("the side navigation lists the story pages in order", async ({ page }) => {
  await expect(page.getByTestId("side-nav").locator("li")).toHaveText(
    STORY_NAMES
  );
});

Then(
  "the side navigation marks {string} as current",
  async ({ page }, name: string) => {
    const item = page.getByTestId("side-nav").getByText(name, { exact: true });
    await expect(item).toHaveAttribute("aria-current", "page");
  }
);

When(
  "I choose {string} in the side navigation",
  async ({ page }, name: string) => {
    await page.getByTestId("side-nav").getByText(name, { exact: true }).click();
  }
);

Then("the side navigation is closed", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "false"
  );
});

Then("the menu button has the focus", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});

Then("there is no menu button", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
});

When("I choose the {string} timeframe", async ({ page }, name: string) => {
  const selector = page.getByTestId("side-nav").getByTestId("timeframe");
  await selector.getByRole("button").click();
  await selector.getByRole("option", { name }).click();
});

Then(
  "the timeframe selector shows {string}",
  async ({ page }, name: string) => {
    await expect(
      page
        .getByTestId("side-nav")
        .getByTestId("timeframe")
        .locator("span")
        .first()
    ).toHaveText(name);
  }
);

Then(
  "the timeframe selector in the side navigation shows {string}",
  async ({ page }, name: string) => {
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(
      page
        .getByTestId("side-nav")
        .getByTestId("timeframe")
        .locator("span")
        .first()
    ).toHaveText(name);
  }
);

When("I hide the first movie", async ({ page }) => {
  await page.locator("svg.lucide-trash-2").first().click();
});

Then(
  "the page heading is described by {string}",
  async ({ page }, label: string) => {
    await expect(
      page.getByRole("heading", { level: 1 }).first()
    ).toHaveAccessibleDescription(label);
  }
);

Then("the page says it covers {string}", async ({ page }, label: string) => {
  await expect(page.getByTestId("timeframe-label")).toHaveText(label);
});

Then(
  "the page does not repeat the timeframe above its card",
  async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
    await expect(page.getByTestId("timeframe-label")).toHaveCount(0);
  }
);

Then(
  "the side navigation lists only {string}",
  async ({ page }, names: string) => {
    await expect(page.getByTestId("side-nav").locator("li")).toHaveText(
      names.split(", ")
    );
  }
);

/** The SQL each page sent to the backend since "I am recording the data requests". */
const recorded = new WeakMap<Page, string[]>();

Given("I am recording the data requests", ({ page }) => {
  const queries: string[] = [];
  recorded.set(page, queries);
  page.on("request", (request) => {
    if (!request.url().endsWith("/api/playback-report")) return;
    const body = request.postDataJSON() as { query?: string } | null;
    if (body?.query) queries.push(body.query);
  });
});

Then(
  "the audio, live TV and show-of-the-month data for last month is requested without opening those pages",
  async ({ page }) => {
    const since = `DateCreated > '${format(startOfMonth(subMonths(NOW, 1)), "yyyy-MM-dd")}'`;
    const sent = (marker: string) =>
      (recorded.get(page) ?? []).filter(
        (query) => query.includes(marker) && query.includes(since)
      ).length;
    await expect.poll(() => sent("ItemType = 'Audio'")).toBeGreaterThan(0);
    await expect.poll(() => sent("ItemType = 'TvChannel'")).toBeGreaterThan(0);
    await expect.poll(() => sent("strftime('%Y-%m'")).toBeGreaterThan(0);
  }
);
