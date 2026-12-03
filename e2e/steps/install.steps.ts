import { expect, type Page } from "@playwright/test";
import { Given, When, Then } from "./fixtures";

type Manifest = {
  name: string;
  display: string;
  start_url: string;
  icons: { src: string; sizes: string }[];
};

const manifest = (page: Page): Promise<Manifest> =>
  page.evaluate(async () => {
    const link = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]'
    );
    if (!link) throw new Error("The page links no manifest");
    return (await (await fetch(link.href)).json()) as Manifest;
  });

/** The pixel size of an image as "WxH". Rejects when it does not load as an image. */
const imageSize = (page: Page, src: string): Promise<string> =>
  page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return `${img.naturalWidth}x${img.naturalHeight}`;
  }, src);

/** The paths held in each cache, by cache name. */
const cached = (page: Page): Promise<Record<string, string[]>> =>
  page.evaluate(async () => {
    const all: Record<string, string[]> = {};
    for (const name of await caches.keys()) {
      const requests = await (await caches.open(name)).keys();
      all[name] = requests.map((r) => {
        const url = new URL(r.url);
        return url.origin === location.origin ? url.pathname : url.href;
      });
    }
    return all;
  });

Then(
  "the manifest describes a standalone app called {string}",
  async ({ page }, name: string) => {
    expect(await manifest(page)).toMatchObject({
      name,
      display: "standalone",
      start_url: "/",
    });
  }
);

Then(
  "every icon in the manifest loads at its declared size",
  async ({ page }) => {
    const { icons } = await manifest(page);
    expect(icons.map((i) => i.sizes)).toEqual(
      expect.arrayContaining(["192x192", "512x512"])
    );
    for (const icon of icons)
      expect(await imageSize(page, icon.src)).toBe(icon.sizes);
  }
);

Then("the Apple home screen icon loads", async ({ page }) => {
  const href = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  expect(await imageSize(page, href ?? "")).toBe("180x180");
});

Given("the app is ready to work offline", async ({ page }) => {
  // The app asks for its service worker once it has loaded.
  await expect
    .poll(() =>
      page.evaluate(async () =>
        Boolean(await navigator.serviceWorker.getRegistration())
      )
    )
    .toBe(true);
  await page.evaluate(async () => void (await navigator.serviceWorker.ready));
  // A page is only served through the worker, and so kept, from the next load on.
  await page.reload();
  await expect
    .poll(async () => Object.values(await cached(page)).flat())
    .toEqual(
      expect.arrayContaining([
        "/index.html",
        expect.stringMatching(/^\/assets\/.+\.js$/),
        expect.stringMatching(/^\/assets\/.+\.css$/),
      ])
    );
});

When("the network goes away", async ({ page }) => {
  await page.context().setOffline(true);
});

Then("the sign-in form is shown", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: "Connect to Jellyfin" })
  ).toBeVisible();
});

Then("only the app's page and built files are cached", async ({ page }) => {
  const paths = Object.values(await cached(page)).flat();
  expect(
    paths.filter((p) => p !== "/index.html" && !p.startsWith("/assets/"))
  ).toEqual([]);
});

Given("an earlier version of the app left a cache behind", async ({ page }) => {
  // A file with no scripts, so the app has not started yet.
  await page.goto("/vite.svg");
  await page.evaluate(async () => {
    for (const name of ["wrapped-shell-v1", "another-app"])
      await (await caches.open(name)).put("/old", new Response("old"));
  });
});

Then("the earlier cache is removed", async ({ page }) => {
  await expect
    .poll(async () => Object.keys(await cached(page)))
    .not.toContain("wrapped-shell-v1");
});

Then("caches belonging to anything else remain", async ({ page }) => {
  expect(Object.keys(await cached(page))).toContain("another-app");
});
