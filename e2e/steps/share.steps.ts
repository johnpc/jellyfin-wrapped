import { expect, type Download } from "@playwright/test";
import { Given, When, Then } from "./fixtures";
import { recordShareCaptures, shareCaptures } from "./share-capture";

const SHARE = "Share this page";
const downloads = new WeakMap<object, Promise<Download>>();

When("I tap the Share button", async ({ page }) => {
  await recordShareCaptures(page);
  await page.getByRole("button", { name: SHARE }).click();
});

Then("the share preview shows a 9:16 image", async ({ page }) => {
  const img = page.getByRole("dialog").getByRole("img", { name: /Preview/ });
  await expect(img).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(() =>
      img.evaluate((el: HTMLImageElement) =>
        el.complete && el.naturalWidth > 0
          ? Math.round((el.naturalHeight / el.naturalWidth) * 100) / 100
          : 0
      )
    )
    .toBeCloseTo(16 / 9, 1);
});

When("I save the shared image", async ({ page }) => {
  downloads.set(page, page.waitForEvent("download"));
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Save image" })
    .click();
});

Then("a PNG named {string} is downloaded", async ({ page }, name: string) => {
  const download = await downloads.get(page);
  expect(download?.suggestedFilename()).toBe(name);
});

When("I close the share preview", async ({ page }) => {
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

Given("there is no Share button", async ({ page }) => {
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.getByRole("button", { name: SHARE })).toHaveCount(0);
});

Then(
  "the image was drawn from the {string} card",
  async ({ page }, title: string) => {
    const captures = await shareCaptures(page);
    expect(captures.map((c) => c.source)).toEqual(["card"]);
    expect(captures[0].text).toContain(title);
  }
);

Then("no word in the image is broken across lines", async ({ page }) => {
  const captures = await shareCaptures(page);
  expect(captures.length).toBeGreaterThan(0);
  expect(captures.flatMap((c) => c.broken)).toEqual([]);
});

Then(
  "the share image is {int} by {int} pixels",
  async ({ page }, width: number, height: number) => {
    const img = page.getByRole("dialog").getByRole("img", { name: /Preview/ });
    await expect
      .poll(() =>
        img.evaluate((el: HTMLImageElement) =>
          el.complete ? `${el.naturalWidth}x${el.naturalHeight}` : ""
        )
      )
      .toBe(`${width}x${height}`);
  }
);
