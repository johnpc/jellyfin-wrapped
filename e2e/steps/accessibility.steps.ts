import { expect } from "@playwright/test";
import { When, Then } from "./fixtures";

When("I press the {word} key", async ({ page }, key: string) => {
  await page.keyboard.press(key);
});

Then("the focus is on the {string} link", async ({ page }, name: string) => {
  await expect(page.getByRole("link", { name })).toBeFocused();
});

Then("the page content is shown", async ({ page }) => {
  await expect(page.locator("main")).toBeVisible();
});

Then("the focus is on the page content", async ({ page }) => {
  await expect(page.locator("main")).toBeFocused();
});

/** Presses Tab until `stop` says the focused element is the one wanted, or `limit` presses. */
async function tabUntil(
  page: import("@playwright/test").Page,
  stop: (focused: { text: string; inMenu: boolean }) => boolean,
  limit: number
): Promise<boolean> {
  for (let presses = 0; presses < limit; presses++) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => ({
      text: document.activeElement?.textContent?.trim() ?? "",
      inMenu: !!document.activeElement?.closest('[data-testid="side-nav"]'),
    }));
    if (stop(focused)) return true;
  }
  return false;
}

Then("Tab never reaches a page of the closed menu", async ({ page }) => {
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  const reached = await tabUntil(page, (focused) => focused.inMenu, 25);
  expect(reached, "a closed menu took focus").toBe(false);
});

When("I tab to {string} and press Enter", async ({ page }, name: string) => {
  const found = await tabUntil(
    page,
    (focused) => focused.inMenu && focused.text === name,
    40
  );
  expect(found, `Tab never reached "${name}"`).toBe(true);
  await page.keyboard.press("Enter");
});

Then("the browser tab is titled {string}", async ({ page }, title: string) => {
  await expect(page).toHaveTitle(title);
});

Then("the screen reader is told {string}", async ({ page }, text: string) => {
  await expect(page.getByTestId("route-announcement")).toHaveText(text);
});
