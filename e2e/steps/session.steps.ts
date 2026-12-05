import { expect, type Page } from "@playwright/test";
import { Given, When, Then, seedSession, type World } from "./fixtures";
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

async function signIn(page: Page, user: string, password: string) {
  // Without a JELLYFIN_SERVER_URL baked into the build the form asks for the server.
  const serverUrl = page.locator("#server-url");
  if (await serverUrl.isVisible()) await serverUrl.fill(FAKE_JELLYFIN);
  await page.fill("#username", user);
  await page.fill("#password", password);
  await page.getByRole("button", { name: "Connect to Server" }).click();
}

When(
  "I sign in as {string} with password {string}",
  async ({ page }, user: string, password: string) => {
    await signIn(page, user, password);
  }
);

Then("the form shows the error {string}", async ({ page }, message: string) => {
  await expect(page.getByRole("alert")).toHaveText(message);
});

Then(
  "the form shows the status {string}",
  async ({ page }, message: string) => {
    await expect(
      page.locator('[role="status"]:not([data-testid="route-announcement"])')
    ).toHaveText(message);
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

const storedToken = (page: Page) =>
  page.evaluate(
    () =>
      localStorage.getItem("jellyfinAuthToken") ??
      sessionStorage.getItem("jellyfinAuthToken")
  );

Then("no session token is stored", async ({ page }) => {
  expect(await storedToken(page)).toBeNull();
});

Given("I tick {string}", async ({ page }, label: string) => {
  await page.getByLabel(label).check();
});

Then("{string} is not ticked", async ({ page }, label: string) => {
  await expect(page.getByLabel(label)).not.toBeChecked();
});

const otherTab = (world: World): Page => {
  if (!world.otherTab) throw new Error("No other tab is open");
  return world.otherTab;
};

When("I open the app in another tab", async ({ page, world }) => {
  world.otherTab = await page.context().newPage();
  await world.otherTab.goto("/TopTen");
});

When(
  "I sign in as {string} with password {string} on the other tab",
  async ({ world }, user: string, password: string) => {
    const tab = otherTab(world);
    await expect(tab).toHaveURL(/\/configure$/);
    await signIn(tab, user, password);
    await expect(tab).toHaveURL(/\/loading$/);
  }
);

Then("the other tab asks me to sign in", async ({ world }) => {
  await expect(otherTab(world)).toHaveURL(/\/configure$/);
});

Then("the other tab shows my Top 10", async ({ world }) => {
  await expect(otherTab(world)).toHaveURL(/\/TopTen$/);
  await expect(
    otherTab(world).getByRole("heading", { level: 1 }).first()
  ).toContainText("Your Top 10");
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
  const token = await storedToken(page);
  const me = await page.request.get(`${FAKE_JELLYFIN}/Users/Me`, {
    headers: { Authorization: `MediaBrowser Token="${token}"` },
  });
  expect(me.status()).toBe(200);
});

When("I note my session token", async ({ page, world }) => {
  world.notedToken = (await storedToken(page)) ?? undefined;
  expect(world.notedToken).toBeTruthy();
});

const serverAccepts = async (page: Page, token: string | undefined) =>
  (
    await page.request.get(`${FAKE_JELLYFIN}/Users/Me`, {
      headers: { Authorization: `MediaBrowser Token="${token}"` },
    })
  ).status();

Then("the server no longer accepts that token", async ({ page, world }) => {
  await expect.poll(() => serverAccepts(page, world.notedToken)).toBe(401);
});

Then("the server still accepts that token", async ({ page, world }) => {
  expect(await serverAccepts(page, world.notedToken)).toBe(200);
});

Given("the user's libraries cannot be listed", async ({ page }) => {
  await page.route("**/UserViews*", (route) =>
    route.abort("connectionrefused")
  );
});

Then("the Top 10 lists movies but no shows", async ({ page }) => {
  await expect(
    page.getByRole("heading", { level: 2, name: "Top Movies" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Top Shows" })
  ).toHaveCount(0);
});
