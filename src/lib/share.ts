import { getFontEmbedCSS, toBlob } from "html-to-image";

const BLANK =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Embedding web fonts means fetching and encoding every font file. Do it once and reuse it.
let fontCss: Promise<string> | undefined;
const fonts = (node: HTMLElement) =>
  (fontCss ??= getFontEmbedCSS(node).catch(() => ""));
export const warmShare = () => void fonts(document.body);

// Wait for the <img> elements in `el` to exist and finish loading.
export async function loadImages(el: HTMLElement) {
  try {
    await document.fonts?.ready;
  } catch {
    // fonts are best effort
  }
  let last = -1;
  let stable = 0;
  for (let i = 0; i < 80 && stable < 3; i++) {
    await sleep(100);
    const imgs = [...el.querySelectorAll("img")];
    const done = imgs.every((img) => img.complete);
    stable = imgs.length === last && done ? stable + 1 : 0;
    last = imgs.length;
  }
}

export async function snapshot(
  node: HTMLElement,
  style?: Partial<CSSStyleDeclaration>
): Promise<Blob> {
  const options = {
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
export async function renderElement(
  el: HTMLElement,
  opts: { flat?: boolean } = {}
): Promise<Blob> {
  await loadImages(el);
  return snapshot(el, {
    margin: "0",
    ...(opts.flat ? { borderRadius: "0" } : {}),
  });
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
