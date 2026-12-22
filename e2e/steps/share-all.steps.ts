import { readFile } from "node:fs/promises";
import { expect, type Download, type Page } from "@playwright/test";
import { unzipSync } from "fflate";
import { STORY } from "../../src/state/story";
import { Given, When, Then } from "./fixtures";
import { recordShareCaptures, shareCaptures } from "./share-capture";

const POSTERS = "**/Images/Primary*";
const downloads = new WeakMap<Page, Download[]>();
const zips = new WeakMap<Page, Record<string, Uint8Array>>();

/** The files of the zip the scenario downloaded, by name. */
export const zipFiles = (page: Page): Record<string, Uint8Array> => {
  const zip = zips.get(page);
  if (!zip) throw new Error("No zip was downloaded");
  return zip;
};
const files = zipFiles;

/** Notes every file the page downloads from now on. */
export function watchDownloads(page: Page): void {
  if (downloads.has(page)) return;
  const seen: Download[] = [];
  downloads.set(page, seen);
  page.on("download", (download) => seen.push(download));
}

async function startDownload(page: Page): Promise<void> {
  watchDownloads(page);
  await recordShareCaptures(page);
  await page.getByRole("button", { name: "Download all images" }).click();
}

Given("posters never finish loading", async ({ page }) => {
  await page.route(POSTERS, () => undefined);
});

When("posters load again", async ({ page }) => {
  await page.unroute(POSTERS);
});

Given("the library's new titles cannot be loaded", async ({ page }) => {
  await page.route(/\/Items\?.*sortBy=DateCreated/i, (route) =>
    route.abort("connectionrefused")
  );
});

When("I start downloading all images", async ({ page }) => {
  await startDownload(page);
  await expect(page.getByRole("dialog").getByRole("progressbar")).toBeVisible();
});

When("I cancel the download", async ({ page }) => {
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancel" })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

When("I download all images", async ({ page }) => {
  await startDownload(page);
  await expect(
    page.getByRole("dialog").getByRole("button", { name: "Download again" })
  ).toBeVisible({ timeout: 45_000 });
});

Then("a zip named {string} is downloaded", async ({ page }, name: string) => {
  await expect.poll(() => downloads.get(page)?.length).toBe(1);
  const [download] = downloads.get(page) ?? [];
  expect(download.suggestedFilename()).toBe(name);
  zips.set(page, unzipSync(await readFile(await download.path())));
});

Then("nothing was downloaded", ({ page }) => {
  expect(downloads.get(page)).toEqual([]);
});

Then("only one file was downloaded", ({ page }) => {
  expect(downloads.get(page)).toHaveLength(1);
});

Then(
  "the zip holds a {int} by {int} PNG for every page in the story, in order",
  ({ page }, width: number, height: number) => {
    const zip = files(page);
    expect(Object.keys(zip)).toEqual(
      STORY.map(
        ({ path }, i) =>
          `${String(i + 1).padStart(2, "0")}-${path.slice(1)}.png`
      )
    );
    for (const data of Object.values(zip)) {
      // A PNG names itself in bytes 1-3 and gives its size at bytes 16 and 20.
      const png = Buffer.from(data);
      expect(png.toString("latin1", 1, 4)).toBe("PNG");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
        width,
        height,
      ]);
    }
  }
);

Then("the zip holds only {string}", ({ page }, names: string) => {
  expect(Object.keys(files(page))).toEqual(names.split(", "));
});

Then("the zip has no image of {string}", ({ page }, pages: string) => {
  const names = Object.keys(files(page)).map((n) =>
    n.replace(/^\d+-|\.png$/g, "")
  );
  expect(names).toContain("movies");
  for (const name of pages.split(", ")) expect(names).not.toContain(name);
});

Then("every image in the zip was drawn from a card", async ({ page }) => {
  const captures = await shareCaptures(page);
  expect(captures.map((c) => c.source)).toEqual(STORY.map(() => "card"));
});

// A card smaller than the image leaves its far corners transparent.
Then("every image in the zip is filled to its edges", async ({ page }) => {
  const images = Object.entries(files(page)).map(([name, data]) => ({
    name,
    base64: Buffer.from(data).toString("base64"),
  }));
  const unfilled = await page.evaluate(async (images) => {
    const found: string[] = [];
    for (const { name, base64 } of images) {
      const img = new Image();
      img.src = `data:image/png;base64,${base64}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No canvas");
      context.drawImage(img, 0, 0);
      const right = canvas.width - 1;
      const bottom = canvas.height - 1;
      const corners = [
        [0, 0],
        [right, 0],
        [0, bottom],
        [right, bottom],
      ];
      if (
        corners.some(
          ([x, y]) => context.getImageData(x, y, 1, 1).data[3] !== 255
        )
      )
        found.push(name);
    }
    return found;
  }, images);
  expect(unfilled).toEqual([]);
});

Then("the download says that pages may be missing", async ({ page }) => {
  await expect(page.getByRole("dialog")).toContainText("pages may be missing");
});
