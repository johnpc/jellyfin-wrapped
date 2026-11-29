import { getWatermark } from "@/lib/watermark";
import { formatTimeframeLabel, getCurrentTimeframe } from "@/lib/timeframe";
import { loadImages, snapshot } from "./share";
import { CARD_H, CARD_W, OFFSCREEN_CSS } from "./share-constants";
import { CROP_LAYOUT_WIDTH, cropScale, wallLayout } from "./share-wall";

const h = (tag: string, css: string, text?: string) => {
  const e = document.createElement(tag);
  e.style.cssText = css;
  if (text) e.textContent = text;
  return e;
};

// Portrait posters on the page, in order, without repeats.
function posterUrls(el: HTMLElement): string[] {
  const urls = [...el.querySelectorAll("img")]
    .filter((img) => {
      const ratio = img.naturalHeight / (img.naturalWidth || 1);
      return (
        img.complete &&
        img.naturalWidth > 0 &&
        img.clientWidth >= 48 &&
        ratio > 1.2 &&
        ratio < 1.8
      );
    })
    .map((img) => img.currentSrc || img.src);
  return [...new Set(urls)];
}

// Pages without a card of their own (or whose card has nothing to show), one screen: a wall of
// the page's posters under its title, or, with no posters at all, the top of the page.
export async function renderPage(
  el: HTMLElement,
  backgroundColor: string
): Promise<Blob> {
  await loadImages(el);
  // The same size as every card, so every share image is 720x1280 whatever the screen.
  const width = CARD_W;
  const height = CARD_H;

  const holder = h("div", OFFSCREEN_CSS);
  const card = h(
    "div",
    `position:relative;box-sizing:border-box;overflow:hidden;width:${width}px;height:${height}px;background:${backgroundColor};color:white;font-family:inherit;`
  );
  holder.appendChild(card);

  const posters = posterUrls(el);
  const wall = posters.length > 0;
  card.dataset.shareCapture = wall ? "wall" : "page";
  if (wall) buildWall(card, el, posters);
  else cropPage(card, el, width);

  // Stay inside the Radix theme: its font and design tokens do not reach <body>.
  (el.closest(".radix-themes") ?? document.body).appendChild(holder);
  try {
    if (wall) await loadImages(card);
    return await snapshot(card);
  } finally {
    holder.remove();
  }
}

// Even one poster makes a wall: a copy of the page squeezed to the image width breaks its
// poster grid into columns too narrow for a word.
function buildWall(card: HTMLElement, el: HTMLElement, found: string[]) {
  const { cols, count, maxTile } = wallLayout(found.length);
  card.style.cssText += "padding:24px;display:flex;flex-direction:column;";
  card.appendChild(
    h(
      "div",
      "font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.85;",
      "Jellyfin Wrapped"
    )
  );
  card.appendChild(
    h(
      "div",
      "font-size:28px;font-weight:800;line-height:1.15;margin:4px 0 16px;",
      el.querySelector("h1")?.textContent ?? ""
    )
  );
  const column = maxTile ? `minmax(0,${maxTile}px)` : "1fr";
  const grid = h(
    "div",
    `display:grid;grid-template-columns:repeat(${cols},${column});justify-content:center;gap:8px;`
  );
  for (const src of found.slice(0, count)) {
    const img = document.createElement("img");
    img.src = src;
    img.style.cssText =
      "display:block;width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px;";
    grid.appendChild(img);
  }
  card.appendChild(grid);
  const footer = [formatTimeframeLabel(getCurrentTimeframe()), getWatermark()]
    .filter(Boolean)
    .join(" · ");
  card.appendChild(
    h("div", "margin-top:auto;font-size:12px;opacity:.7;", footer)
  );
}

// The top of the page, laid out at a tablet width and scaled down to the image, so text keeps
// the line breaks it has on a real screen.
function cropPage(card: HTMLElement, el: HTMLElement, width: number) {
  const scale = cropScale(width, CROP_LAYOUT_WIDTH);
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.cssText += `margin:0;padding-top:0;padding-bottom:0;box-sizing:border-box;width:${CROP_LAYOUT_WIDTH}px;transform:scale(${scale});transform-origin:top left;`;
  card.appendChild(clone);
}
