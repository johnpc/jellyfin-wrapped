import { expect } from "@playwright/test";
import { Given, When, Then, seedSession } from "./fixtures";
import { FAKE_JELLYFIN } from "../../playwright.config";

Given("I open the sign-in page", async ({ page }) => {
  await page.goto("/configure");
  await expect(
    page.getByRole("heading", { name: "Connect to Jellyfin" })
  ).toBeVisible();
});

Given("the Jellyfin server is unreachable", async ({ page }) => {
  await page.route("**/Users/AuthenticateByName*", (route) =>
    route.abort("connectionrefused")
  );
});

Given("I am signed in as {string}", async ({ page }, user: string) => {
  expect(user).toBe("john");
  await seedSession(page);
});

Given("my stored token has been revoked", async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem("jellyfinAuthToken", "tok-revoked")
  );
});

When(
  "I sign in as {string} with password {string}",
  async ({ page }, user: string, password: string) => {
    // Without a JELLYFIN_SERVER_URL baked into the build the form asks for the server.
    const serverUrl = page.locator("#server-url");
    if (await serverUrl.isVisible()) await serverUrl.fill(FAKE_JELLYFIN);
    await page.fill("#username", user);
    await page.fill("#password", password);
    await page.getByRole("button", { name: "Connect to Server" }).click();
  }
);

Then("the form shows the error {string}", async ({ page }, message: string) => {
  await expect(page.getByRole("alert")).toHaveText(message);
});

Then(
  "the form shows the status {string}",
  async ({ page }, message: string) => {
    await expect(page.getByRole("status")).toHaveText(message);
  }
);

Then("no browser alert was shown", ({ world }) => {
  expect(world.dialogs).toEqual([]);
});

Then("I am still on the sign-in page", async ({ page }) => {
  await expect(page).toHaveURL(/\/configure$/);
  await expect(
    page.getByRole("button", { name: "Connect to Server" })
  ).toBeEnabled();
});

Then("I see the loading screen finish", async ({ page }) => {
  await expect(page).toHaveURL(/\/loading$/);
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "data-phase",
    "finished",
    {
      timeout: 30_000,
    }
  );
});

Then("no session token is stored", async ({ page }) => {
  expect(
    await page.evaluate(() => localStorage.getItem("jellyfinAuthToken"))
  ).toBeNull();
});

When(
  "{string} signs in on a second browser",
  async ({ browser }, user: string) => {
    // A new context shares no storage with this one, like another machine.
    const context = await browser.newContext();
    const other = await context.newPage();
    await other.goto("/configure");
    await other.locator("#server-url").fill(FAKE_JELLYFIN);
    await other.fill("#username", user);
    await other.fill("#password", "wrapped");
    await other.getByRole("button", { name: "Connect to Server" }).click();
    await expect(other).toHaveURL(/\/loading$/);
    await context.close();
  }
);

Then("this browser's sign-in is still accepted", async ({ page }) => {
  const token = await page.evaluate(() =>
    localStorage.getItem("jellyfinAuthToken")
  );
  const me = await page.request.get(`${FAKE_JELLYFIN}/Users/Me`, {
    headers: { Authorization: `MediaBrowser Token="${token}"` },
  });
  expect(me.status()).toBe(200);
});
