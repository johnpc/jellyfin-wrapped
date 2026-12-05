import { expect } from "@playwright/test";
import { Given, When, Then } from "./fixtures";
import { shareCaptures } from "./share-capture";

Given("the system asks for more contrast", async ({ page }) => {
  await page.emulateMedia({ contrast: "more" });
});

When("I turn on high contrast", async ({ page }) => {
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("checkbox", { name: "High contrast" }).check();
  await page.getByRole("button", { name: "Menu" }).click();
});

Then("high contrast is on in the menu", async ({ page }) => {
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(
    page.getByRole("checkbox", { name: "High contrast" })
  ).toBeChecked();
});

/** WCAG contrast of white against an opaque colour, as `rgb(0-255 ...)` or `color(srgb 0-1 ...)`. */
const whiteContrast = (color: string): number => {
  const scale = color.startsWith("color(") ? 1 : 255;
  const [r, g, b] = (color.match(/\d*\.?\d+/g) ?? []).slice(0, 3).map((v) => {
    const c = Number(v) / scale;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
};

Then(
  "the share image is a solid card with white text at a contrast of at least {int}",
  async ({ page }, minimum: number) => {
    await expect.poll(async () => (await shareCaptures(page)).length).toBe(1);
    const [capture] = await shareCaptures(page);
    expect(capture.contrast).toBe("high");
    expect(capture.background).toMatch(/^(rgb|color)\(/);
    expect(whiteContrast(capture.background)).toBeGreaterThanOrEqual(minimum);
  }
);
