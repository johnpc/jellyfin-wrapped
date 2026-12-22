import { expect } from "@playwright/test";
import { STORY } from "../../src/state/story";
import { Given, When, Then } from "./fixtures";
import { scrollPastImages } from "./scroll-images";

// Every page john can see: he has every kind of library.
const STORY_LENGTH = STORY.length;

// Used as both Given and When in the features; one definition serves both.
Given("I open the {string} page", async ({ page }, path: string) => {
  await page.goto(path);
});

When("I reload the page", async ({ page }) => {
  await page.reload();
});

Then("I am on the {string} page", async ({ page }, path: string) => {
  await expect(page).toHaveURL(
    new RegExp(`${path.replace(/\//g, "\\/")}$`, "i")
  );
});

Then("the page heading contains {string}", async ({ page }, text: string) => {
  await expect(page.getByRole("heading", { level: 1 }).first()).toContainText(
    text
  );
});

Then("every image on the page has loaded", async ({ page }) => {
  await scrollPastImages(page);
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.images].map((img) =>
          img.complete ? img.naturalWidth > 0 : null
        )
      )
    )
    .not.toContain(null);
  const broken = await page.evaluate(() =>
    [...document.images]
      .filter((img) => img.naturalWidth === 0)
      .map((img) => img.src)
  );
  expect(broken).toEqual([]);
});

Then(
  "there are {int} loaded images on the page",
  async ({ page }, count: number) => {
    await expect
      .poll(() =>
        page.evaluate(
          () => [...document.images].filter((i) => i.naturalWidth > 0).length
        )
      )
      .toBe(count);
  }
);

Then(
  "the page does not show a bare {string} line",
  async ({ page }, text: string) => {
    const bare = await page.evaluate(
      (t) =>
        [...document.querySelectorAll("p")].filter(
          (p) => p.textContent?.trim() === t
        ).length,
      text
    );
    expect(bare).toBe(0);
  }
);

Then("the page says {string}", async ({ page }, text: string) => {
  await expect(page.getByText(text)).toBeVisible();
});

Then("the top albums are {string}", async ({ page }, names: string) => {
  await expect(page.getByTestId("top-album").locator("h3")).toHaveText(
    names.split(", ")
  );
});

Then("the page does not say {string}", async ({ page }, text: string) => {
  await expect(page.getByText(text)).toHaveCount(0);
});

Then("no page error was logged", ({ world }) => {
  expect(world.errors).toEqual([]);
});

When("I click {string}", async ({ page }, label: string) => {
  await page.getByRole("button", { name: label, exact: true }).click();
});

When("I press {string}", async ({ page }, key: string) => {
  const path = new URL(page.url()).pathname;
  // The arrow keys are live once the page's story container has mounted.
  await expect(page.locator("html")).toHaveAttribute("data-story-keys", path);
  await page.keyboard.press(key);
});

When(
  "I type {string} into the username field",
  async ({ page }, key: string) => {
    await page.locator("#username").focus();
    await page.keyboard.press(key);
  }
);

Then("the story has no {string} button", async ({ page }, label: string) => {
  await expect(page.getByTestId("story-nav")).toBeVisible();
  await expect(
    page.getByTestId("story-nav").getByRole("button", { name: label })
  ).toHaveCount(0);
});

Then(
  "the story offers {string} instead of {string}",
  async ({ page }, offered: string, missing: string) => {
    const nav = page.getByTestId("story-nav");
    await expect(nav.getByRole("button", { name: offered })).toBeVisible();
    await expect(
      nav.getByRole("button", { name: missing, exact: true })
    ).toHaveCount(0);
  }
);

When(
  "I click {string} through every page of the story",
  async ({ page }, label: string) => {
    for (let i = 0; i < STORY_LENGTH - 1; i++) {
      const before = new URL(page.url()).pathname;
      await page
        .getByTestId("story-nav")
        .getByRole("button", { name: label, exact: true })
        .click();
      await expect(page).not.toHaveURL(new RegExp(`${before}$`));
      await expect(
        page.getByRole("heading", { level: 1 }).first()
      ).toBeVisible();
    }
  }
);

Then("I am on the last page of the story", async ({ page }) => {
  await expect(page).toHaveURL(/\/summary$/);
});

Then(
  "the story navigation is docked to the bottom of the screen",
  async ({ page }) => {
    const box = await page.getByTestId("story-nav").boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    expect(viewport).not.toBeNull();
    expect(Math.round(box!.y + box!.height)).toBe(viewport!.height);
  }
);

Then(
  "{string} is a favorite actor, counted {int} times",
  async ({ page }, name: string, count: number) => {
    await expect(
      page.getByText(`You watched ${name} ${count} times`, { exact: true })
    ).toBeVisible();
  }
);

Then("{string} is not a favorite actor", async ({ page }, name: string) => {
  // The cards arrive together, so one visible card means the list is complete.
  await expect(page.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name })).toHaveCount(0);
});

Then(
  "{string} is a favorite director, counted {int} times",
  async ({ page }, name: string, count: number) => {
    await expect(
      page.getByText(`You watched ${count} titles directed by ${name}`, {
        exact: true,
      })
    ).toBeVisible();
  }
);

Then("{string} is not a favorite director", async ({ page }, name: string) => {
  // The cards arrive together, so one visible card means the list is complete.
  await expect(page.getByRole("heading", { level: 3 }).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name })).toHaveCount(0);
});
