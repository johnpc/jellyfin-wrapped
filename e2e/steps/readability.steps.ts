import { expect, type Page } from "@playwright/test";
import { Then } from "./fixtures";

/**
 * Resolves once the page is scrolled to the top and its heading has not moved for half a
 * second. Measured in time, not frames: headless browsers draw at very different rates.
 */
const settled = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let last = "";
        let since = performance.now();
        const tick = () => {
          const box = document.querySelector("h1")?.getBoundingClientRect();
          const now = `${window.scrollY}:${box?.x}:${box?.y}:${box?.width}`;
          if (now !== last || window.scrollY !== 0) {
            last = now;
            since = performance.now();
          } else if (performance.now() - since >= 500) {
            return resolve();
          }
          requestAnimationFrame(tick);
        };
        tick();
      })
  );

/** Text on the page that the floating menu button sits on top of. */
const textUnderMenu = (page: Page, inOpenMenu = false) =>
  page.evaluate((inOpenMenu) => {
    const menu = document.querySelector('button[aria-label="Menu"]')!;
    const button = menu.getBoundingClientRect();
    const skip = inOpenMenu
      ? 'button[aria-label="Menu"], [aria-hidden]'
      : 'button[aria-label="Menu"], [data-testid="side-nav"], [data-testid="story-nav"], [aria-hidden]';
    const root = inOpenMenu
      ? document.querySelector('[data-testid="side-nav"]')!
      : document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const covered: string[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const parent = node.parentElement;
      if (!text || !parent || parent.closest(skip)) continue;
      // Screen-reader-only text is clipped to a pixel.
      if (parent.getBoundingClientRect().width <= 1) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const hit = [...range.getClientRects()].some(
        (r) =>
          r.width > 1 &&
          r.height > 1 &&
          r.left < button.right &&
          r.right > button.left &&
          r.top < button.bottom &&
          r.bottom > button.top
      );
      if (hit) covered.push(text);
    }
    return covered;
  }, inOpenMenu);

Then("the menu button covers no text on any story page", async ({ page }) => {
  await page.goto("/TopTen");
  const next = page
    .getByTestId("story-nav")
    .getByRole("button", { name: "Next", exact: true });
  const problems: string[] = [];
  for (;;) {
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await settled(page);
    const path = new URL(page.url()).pathname;
    for (const text of await textUnderMenu(page)) {
      problems.push(`${path}: "${text}"`);
    }
    if ((await next.count()) === 0) break;
    await next.click();
    await expect(page).not.toHaveURL(new RegExp(`${path}$`));
  }
  await expect(page).toHaveURL(/\/summary$/);
  expect(problems).toEqual([]);
});

/**
 * WCAG contrast of each element's text against the backgrounds behind it. A canvas
 * does the colour maths, so any CSS colour syntax and transparency work.
 */
const contrasts = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((elements) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const paint = (color: string) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    };
    const luminance = () => {
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return elements.map((element) => {
      // Each ancestor's own background, then the panel a Radix Card paints in ::before.
      const behind: string[] = [];
      for (let e: Element | null = element; e; e = e.parentElement) {
        const panel = getComputedStyle(e, "::before");
        if (panel.content !== "none") behind.unshift(panel.backgroundColor);
        behind.unshift(getComputedStyle(e).backgroundColor);
      }
      paint("white");
      behind.forEach(paint);
      const background = luminance();
      const style = getComputedStyle(element);
      paint(element instanceof SVGElement ? style.fill : style.color);
      const [low, high] = [background, luminance()].sort((a, b) => a - b);
      return {
        text: element.textContent ?? "",
        ratio: Math.round(((high + 0.05) / (low + 0.05)) * 100) / 100,
      };
    });
  });

Then(
  "the calendar subtitle and labels stand out from their card",
  async ({ page }) => {
    await expect(
      page.locator("svg text").filter({ hasText: "Jan" }).first()
    ).toBeVisible();
    const found = [
      ...(await contrasts(page, "h1 + p")),
      ...(await contrasts(page, "svg text")),
    ];
    // The subtitle, twelve month names and at least one year.
    expect(found.length).toBeGreaterThanOrEqual(14);
    expect(found.filter((f) => f.ratio < 4.5)).toEqual([]);
  }
);

Then("a busy day's tooltip can be read", async ({ page }) => {
  await expect(
    page.locator("svg text").filter({ hasText: "Jan" }).first()
  ).toBeVisible();
  // The first day with any plays: its square has one of the activity colours.
  const day = await page.locator("svg rect").evaluateAll((rects) => {
    const activity = [
      "rgb(97, 205, 187)",
      "rgb(151, 227, 213)",
      "rgb(232, 193, 160)",
      "rgb(244, 117, 96)",
    ];
    const busy = rects.find((r) => activity.includes(getComputedStyle(r).fill));
    busy?.scrollIntoView({ block: "center" });
    const box = busy?.getBoundingClientRect();
    return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  });
  expect(day).toBeDefined();
  await page.mouse.move(day!.x, day!.y);
  await expect(page.locator("strong")).toBeVisible();
  const [value] = await contrasts(page, "strong");
  expect(value.ratio).toBeGreaterThanOrEqual(4.5);
});

Then("the calendar month labels keep apart", async ({ page }) => {
  const months = page
    .locator("svg text")
    .filter({ hasText: /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/ });
  await expect(months.first()).toBeVisible();
  const gaps = await months.evaluateAll((labels) => {
    const boxes = labels.map((l) => ({
      text: l.textContent,
      box: l.getBoundingClientRect(),
    }));
    // Each year has its own row of labels.
    return boxes.flatMap(({ text, box }) =>
      boxes
        .filter((o) => o.box.y === box.y && o.box.x > box.x)
        .sort((a, b) => a.box.x - b.box.x)
        .slice(0, 1)
        .map((next) => ({
          between: `${text} ${next.text}`,
          gap: Math.round((next.box.left - box.right) * 10) / 10,
        }))
    );
  });
  expect(gaps.length).toBeGreaterThanOrEqual(11);
  // About a space, at the labels' size.
  expect(gaps.filter((g) => g.gap < 3)).toEqual([]);
});

Then(
  "every text on the sign-in form stands out from the card",
  async ({ page }) => {
    await expect(
      page.getByRole("button", { name: "Connect to Server" })
    ).toBeVisible();
    const found = await contrasts(
      page,
      "form h1, form label, form p, form span"
    );
    // The heading, its subtitle, the field labels and their help text.
    expect(found.length).toBeGreaterThanOrEqual(8);
    expect(found.filter((f) => f.ratio < 4.5)).toEqual([]);
  }
);

Then(
  "every text on the first card stands out from the card",
  async ({ page }) => {
    const card = page.locator(".bg-card").first();
    await expect(card).toBeVisible();
    const found = (
      await contrasts(page, ".bg-card h3, .bg-card p, .bg-card li")
    ).slice(0, 6);
    // At least the title and the line under it.
    expect(found.length).toBeGreaterThanOrEqual(2);
    expect(found.filter((f) => f.ratio < 4.5)).toEqual([]);
  }
);

Then("the menu button covers nothing in the open menu", async ({ page }) => {
  // The menu slides in; check once it is all the way in.
  await expect
    .poll(async () => (await page.getByTestId("side-nav").boundingBox())?.x)
    .toBe(0);
  expect(await textUnderMenu(page, true)).toEqual([]);
});

Then("the skip link's text can be read", async ({ page }) => {
  const [link] = await contrasts(page, ".wrapped-skip-link");
  expect(link.ratio).toBeGreaterThanOrEqual(4.5);
});

/** The ratio of white text to the backgrounds behind `selector`, measured with a probe. */
const whiteOn = async (page: Page, selector: string) => {
  await page
    .locator(selector)
    .first()
    .evaluate((element) => {
      const probe = document.createElement("span");
      probe.dataset.probe = "white";
      probe.style.color = "white";
      probe.textContent = "probe";
      element.appendChild(probe);
    });
  const [value] = await contrasts(page, "[data-probe]");
  await page.locator("[data-probe]").evaluate((probe) => probe.remove());
  return value.ratio;
};

Then(
  "white text on the page's background has a contrast of at least {int}",
  async ({ page }, minimum: number) => {
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await whiteOn(page, "h1")).toBeGreaterThanOrEqual(minimum);
  }
);

Then(
  "every paragraph on the page has a contrast of at least {int}",
  async ({ page }, minimum: number) => {
    await expect(page.locator("h1").first()).toBeVisible();
    const found = await contrasts(page, "main p");
    expect(found.length).toBeGreaterThan(0);
    expect(found.filter((entry) => entry.ratio < minimum)).toEqual([]);
  }
);

Then(
  "all text on the page has a contrast of at least {int}",
  async ({ page }, minimum: number) => {
    await expect(page.locator("h1").first()).toBeVisible();
    // Every element in <main> with text of its own, except gradient headings (transparent fill).
    await page.locator("main *").evaluateAll((elements) => {
      for (const element of elements) {
        const own = [...element.childNodes].some(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
        );
        const fill = getComputedStyle(element).webkitTextFillColor;
        if (own && fill !== "rgba(0, 0, 0, 0)")
          element.setAttribute("data-text", "");
      }
    });
    const found = await contrasts(page, "[data-text]");
    expect(found.length).toBeGreaterThan(0);
    expect(found.filter((entry) => entry.ratio < minimum)).toEqual([]);
  }
);
