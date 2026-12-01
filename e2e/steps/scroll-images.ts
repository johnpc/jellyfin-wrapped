import type { Page } from "@playwright/test";

/** Bring each image into view in turn, which is what makes a lazy one load. */
export async function scrollPastImages(page: Page): Promise<void> {
  // The heading means the page has its data, so its images are in the document.
  await page.getByRole("heading", { level: 1 }).first().waitFor();
  for (const image of await page.locator("img").all())
    await image.scrollIntoViewIfNeeded();
}
