import { getFontEmbedCSS, toBlob } from "html-to-image";
import { CARD_H, CARD_W } from "./share-constants";

const BLANK =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// Embedding web fonts means fetching and encoding every font file. Do it once and reuse it.
let fontCss: Promise<string> | undefined;
const fonts = (node: HTMLElement) =>
  (fontCss ??= getFontEmbedCSS(node).catch(() => ""));
export const warmShare = () => void fonts(document.body);

// Longest a share waits for its images; a poster that never loads is drawn as a blank.
export const IMAGE_WAIT_MS = 8000;

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

// Resolves once the image is decoded or has failed; a broken image must not block the share.
const settle = (img: HTMLImageElement): Promise<void> => {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  img.setAttribute("loading", "eager"); // a lazy one out of view would never load
  return img.decode().catch(() => undefined);
};

// Resolves when `work` does or after `ms`, whichever is first, and leaves no timer behind.
const withDeadline = async (
  work: Promise<unknown>,
  ms: number
): Promise<void> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      work,
      new Promise<void>((resolve) => (timer = setTimeout(resolve, ms))),
    ]);
  } finally {
    clearTimeout(timer);
  }
};

// Wait for the fonts, then for every <img> in `el` to decode. Images that appear while
// waiting (a card still rendering its data) are waited for too, up to IMAGE_WAIT_MS.
export async function loadImages(el: HTMLElement): Promise<void> {
  try {
    await document.fonts?.ready;
  } catch {
    // fonts are best effort
  }
  const deadline = Date.now() + IMAGE_WAIT_MS;
  let seen = -1;
  while (Date.now() < deadline) {
    const imgs = [...el.querySelectorAll("img")];
    if (imgs.length === seen) return;
    seen = imgs.length;
    await withDeadline(Promise.all(imgs.map(settle)), deadline - Date.now());
    await nextFrame();
  }
}

export async function snapshot(
  node: HTMLElement,
  style?: Partial<CSSStyleDeclaration>,
  size?: { width: number; height: number }
): Promise<Blob> {
  const options = {
    ...size,
    pixelRatio: 2,
    cacheBust: false,
    imagePlaceholder: BLANK, // a poster that fails to fetch must not abort the whole image
    fontEmbedCSS: await fonts(node),
    style,
  };
  // Safari draws images late on the first pass, so render once to warm it up.
  if (
    node.querySelector("img") &&
    /^((?!chrome|android).)*safari/i.test(navigator.userAgent)
  )
    await toBlob(node, options);
  const blob = await toBlob(node, options);
  if (!blob) throw new Error("Could not render the image");
  return blob;
}

// An element that is already the shape of the image (a card). Margin is zeroed because the
// capture copies the resolved margin of a centred card and shifts it inside its own frame.
async function renderElement(el: HTMLElement): Promise<Blob> {
  await loadImages(el);
  // Always the card's own size, so a card laid out narrower on a phone still makes a
  // full-size image.
  return snapshot(
    el,
    {
      margin: "0",
      width: `${CARD_W}px`,
      height: `${CARD_H}px`,
    },
    { width: CARD_W, height: CARD_H }
  );
}

/** The image of the card in `holder`, or null when the card had nothing to show. */
export async function captureCard(holder: HTMLElement): Promise<Blob | null> {
  if (!holder.firstElementChild) return null;
  // Tagged only while it is the capture, so tests see exactly one source per share.
  holder.dataset.shareCapture = "card";
  try {
    return await renderElement(holder);
  } finally {
    delete holder.dataset.shareCapture;
  }
}

export const makeFile = (blob: Blob, name: string) =>
  new File([blob], name, { type: "image/png" });

export const canShareFile = (file: File) =>
  typeof navigator.share === "function" &&
  typeof navigator.canShare === "function" &&
  navigator.canShare({ files: [file] });

export async function shareFile(file: File): Promise<void> {
  try {
    await navigator.share({ files: [file], title: "My Jellyfin Wrapped" });
  } catch (error) {
    if ((error as Error).name !== "AbortError") throw error; // closing the sheet is not an error
  }
}

export function saveFile(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
