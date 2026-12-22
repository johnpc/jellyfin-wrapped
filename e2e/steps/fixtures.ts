import { test as base, createBdd } from "playwright-bdd";
import type { Page } from "@playwright/test";
import { FAKE_JELLYFIN } from "../../playwright.config";
import { NOW } from "../fixtures/fake-jellyfin/clock.mjs";
import { FIRST_PLAY } from "../fixtures/fake-jellyfin/plays.mjs";

/** Console/page errors collected per scenario, so steps can assert on them. */
export type World = {
  errors: string[];
  dialogs: string[];
  otherTab?: Page;
  /** A session token noted during the scenario, to check with the server later. */
  notedToken?: string;
};

export const test = base.extend<{ world: World }>({
  // The browser starts at the fake's fixed today and its clock then runs normally.
  page: async ({ page }, use) => {
    await page.clock.install({ time: NOW });
    await use(page);
  },
  world: async ({ page }, use) => {
    const world: World = { errors: [], dialogs: [] };
    page.on("pageerror", (e) => world.errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error") world.errors.push(m.text());
    });
    page.on("dialog", async (d) => {
      world.dialogs.push(d.message());
      await d.dismiss();
    });
    await use(world);
  },
});

export const { Given, When, Then } = createBdd(test);

/** Pre-seed the session the way a returning user has it, no sign-in round trip. */
export async function seedSession(
  page: Page,
  token = "tok-john-static"
): Promise<void> {
  await page.goto("/configure");
  await page.evaluate(
    ({ token, server }) => {
      localStorage.setItem("jellyfinServerUrl", server);
      localStorage.setItem("jellyfinAuthToken", token);
      localStorage.setItem("jellyfinUsername", "john");
      localStorage.removeItem("jellyfinwrapped_hidden_items");
      sessionStorage.removeItem("jellyfin-wrapped-timeframe");
      sessionStorage.removeItem("jellyfin-wrapped-view-as");
    },
    { token, server: FAKE_JELLYFIN }
  );
}

/** The date of the earliest play the fake Jellyfin has for John. */
export const firstPlay = (): Date => new Date(FIRST_PLAY.replace(" ", "T"));
