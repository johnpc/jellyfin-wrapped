import { zipSync } from "fflate";

export type ZipImage = {
  path: string;
  blob: Blob;
  /** The user the image is about, when the zip holds more than one. */
  folder?: string;
};

// Anything but letters and digits becomes one dash, so a name is safe on every system.
const slug = (text: string): string =>
  text.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

/** "wrapped-john-last-12-months.zip": whose review it is, and of when. */
export const zipName = (
  username: string | undefined,
  timeframeId: string
): string =>
  ["wrapped", slug(username ?? ""), timeframeId].filter(Boolean).join("-") +
  ".zip";

/**
 * One zip of the images, numbered so they sort in the order of the story. Images with a
 * folder go in a directory of that name, numbered within it.
 */
export async function zipImages(
  images: readonly ZipImage[],
  name: string
): Promise<File> {
  const files: Record<string, Uint8Array> = {};
  const counts = new Map<string, number>();
  for (const { path, blob, folder } of images) {
    const dir = folder === undefined ? "" : `${slug(folder)}/`;
    const count = (counts.get(dir) ?? 0) + 1;
    counts.set(dir, count);
    const number = String(count).padStart(2, "0");
    files[`${dir}${number}-${slug(path)}.png`] = new Uint8Array(
      await blob.arrayBuffer()
    );
  }
  // Stored, not compressed (PNGs already are), and on this thread: the site's
  // Content-Security-Policy does not allow the blob worker the async version starts.
  return new File([zipSync(files, { level: 0 })], name, {
    type: "application/zip",
  });
}
