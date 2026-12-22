import { expect, type Page } from "@playwright/test";
import { STORY } from "../../src/state/story";
import { BACKEND } from "../../playwright.config";
import { When, Then } from "./fixtures";
import { watchDownloads, zipFiles } from "./share-all.steps";

const viewAs = (page: Page) =>
  page.getByTestId("side-nav").getByTestId("view-as");

When("I view the wrapped of {string}", async ({ page }, name: string) => {
  await viewAs(page).selectOption({ label: name });
});

Then("the page says I am viewing {string}", async ({ page }, name: string) => {
  await expect(page.getByTestId("viewing-as")).toContainText(
    `Viewing ${name}’s wrapped`
  );
});

Then("the page does not say whose wrapped I am viewing", async ({ page }) => {
  await expect(page.getByTestId("viewing-as")).toHaveCount(0);
});

When("I go back to my own wrapped", async ({ page }) => {
  await page.getByRole("button", { name: "Back to mine" }).click();
});

Then("there is no way to view another user", async ({ page }) => {
  await expect(page.getByTestId("side-nav")).toBeVisible();
  await expect(viewAs(page)).toHaveCount(0);
});

Then("the server refuses me another user's plays", async ({ page }) => {
  // Kept in sessionStorage unless "remember me" was ticked.
  const token = await page.evaluate(
    () =>
      sessionStorage.getItem("jellyfinAuthToken") ??
      localStorage.getItem("jellyfinAuthToken")
  );
  expect(token).toBeTruthy();
  // john's id in the fake Jellyfin (catalog.mjs).
  const john = "1".repeat(32);
  const res = await page.request.post(`${BACKEND}/api/playback-report`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      query: "SELECT COUNT(*) FROM PlaybackActivity",
      userId: john,
    },
  });
  expect(res.status()).toBe(403);
});

When("I download for everyone", async ({ page }) => {
  watchDownloads(page);
  await page.getByRole("button", { name: "Download for everyone" }).click();
  await expect(
    page.getByRole("dialog").getByRole("button", { name: "Download again" })
  ).toBeVisible({ timeout: 55_000 });
});

const folders = (files: Record<string, Uint8Array>): string[] =>
  [...new Set(Object.keys(files).map((name) => name.split("/")[0]))].sort();

const inFolder = (files: Record<string, Uint8Array>, folder: string) =>
  Object.keys(files)
    .filter((name) => name.startsWith(`${folder}/`))
    .map((name) => name.slice(folder.length + 1));

Then("the zip has a folder for each of {string}", ({ page }, names: string) => {
  expect(folders(zipFiles(page))).toEqual(names.split(", ").sort());
});

Then(
  "the folder {string} holds only {string}",
  ({ page }, folder: string, names: string) => {
    expect(inFolder(zipFiles(page), folder)).toEqual(names.split(", "));
  }
);

Then(
  "the folder {string} holds an image for every page in the story",
  ({ page }, folder: string) => {
    expect(inFolder(zipFiles(page), folder)).toEqual(
      STORY.map(
        ({ path }, i) =>
          `${String(i + 1).padStart(2, "0")}-${path.slice(1)}.png`
      )
    );
  }
);

Then(
  "the folder {string} has no image of {string}",
  ({ page }, folder: string, pages: string) => {
    const names = inFolder(zipFiles(page), folder).map((n) =>
      n.replace(/^\d+-|\.png$/g, "")
    );
    expect(names).toContain("movies");
    for (const name of pages.split(", ")) expect(names).not.toContain(name);
  }
);
