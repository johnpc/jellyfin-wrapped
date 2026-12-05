import type { Page } from "@playwright/test";

/** What the share image was drawn from, recorded the moment it was put on the page. */
export type ShareCapture = {
  source: string;
  text: string;
  broken: string[];
  /** `data-share-contrast` of the card, and its computed background colour. */
  contrast: string;
  background: string;
};

type Recorder = Window & { __shareCaptures?: ShareCapture[] };

/**
 * Watch for the element the share image is drawn from (`data-share-capture`) and record its
 * source, its text and every word the layout split across two lines. It is measured the
 * moment it is tagged, before the capture removes it or its tag again.
 */
export async function recordShareCaptures(page: Page): Promise<void> {
  await page.evaluate(() => {
    const win = window as Recorder;
    if (win.__shareCaptures) return;
    const captures: ShareCapture[] = [];
    win.__shareCaptures = captures;
    const brokenWords = (root: Element): string[] => {
      const broken: string[] = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const word of (node.textContent ?? "").matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, word.index);
          range.setEnd(node, word.index + word[0].length);
          const lines = new Set(
            [...range.getClientRects()]
              .filter((r) => r.width > 0)
              .map((r) => Math.round(r.top))
          );
          if (lines.size > 1) broken.push(word[0]);
        }
      }
      return broken;
    };
    const record = (el: Element): void => {
      const card = el.matches("[data-share-contrast]")
        ? el
        : el.querySelector("[data-share-contrast]");
      captures.push({
        source: el.getAttribute("data-share-capture") ?? "",
        text: el.textContent ?? "",
        broken: brokenWords(el),
        contrast: card?.getAttribute("data-share-contrast") ?? "",
        background: card ? getComputedStyle(card).backgroundColor : "",
      });
    };
    // A capture source is either added already tagged (wall, page) or tagged in place (card).
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes") {
          if (
            m.target instanceof Element &&
            m.target.hasAttribute(m.attributeName ?? "")
          )
            record(m.target);
          continue;
        }
        for (const added of m.addedNodes) {
          if (!(added instanceof Element)) continue;
          if (added.matches("[data-share-capture]")) record(added);
          added.querySelectorAll("[data-share-capture]").forEach(record);
        }
      }
    }).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-share-capture"],
    });
  });
}

export const shareCaptures = (page: Page): Promise<ShareCapture[]> =>
  page.evaluate(() => (window as Recorder).__shareCaptures ?? []);
