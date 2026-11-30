import { expect, type Page } from "@playwright/test";
import { Given, When, Then } from "./fixtures";
import { scrollPastImages } from "./scroll-images";

/** The posters each page has asked the server for. */
const requested = new WeakMap<Page, Set<string>>();
const count = (page: Page) => requested.get(page)?.size ?? 0;

// Browsers load a few thousand pixels ahead, which holds all of the fake's small library.
Given("cards are spaced far apart, as in a long list", async ({ page }) => {
  await page.addInitScript(() =>
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = ".bg-card { margin-bottom: 1500px; }";
      document.head.appendChild(style);
    })
  );
});

When(
  "I open the {string} page and watch which posters it requests",
  async ({ page }, path: string) => {
    const posters = new Set<string>();
    requested.set(page, posters);
    page.on("request", (request) => {
      if (/\/Items\/[^/]+\/Images\/Primary/.test(request.url()))
        posters.add(request.url());
    });
    await page.goto(path);
  }
);

Then("the first poster has loaded", async ({ page }) => {
  await expect
    .poll(() =>
      page
        .locator("img")
        .first()
        .evaluate((img: HTMLImageElement) => img.naturalWidth)
    )
    .toBeGreaterThan(0);
});

Then(
  "only some of the {int} posters have been requested",
  ({ page }, total: number) => {
    expect(count(page)).toBeGreaterThan(0);
    expect(count(page)).toBeLessThan(total);
  }
);

When("I scroll past every image on the page", async ({ page }) => {
  await scrollPastImages(page);
});

Then(
  "all {int} posters have been requested",
  async ({ page }, total: number) => {
    await expect.poll(() => count(page)).toBe(total);
  }
);
