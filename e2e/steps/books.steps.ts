import { expect } from "@playwright/test";
import { Then } from "./fixtures";

Then("the books are {string}", async ({ page }, names: string) => {
  await expect(page.getByTestId("book").locator("h3")).toHaveText(
    names.split(", ")
  );
});

Then("the first book says {string}", async ({ page }, text: string) => {
  await expect(page.getByTestId("book").first()).toContainText(text);
});
