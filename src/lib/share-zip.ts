import { zipSync } from "fflate";

export type ZipImage = { path: string; blob: Blob };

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

/** One zip of the images, numbered so they sort in the order of the story. */
export async function zipImages(
  images: readonly ZipImage[],
  name: string
): Promise<File> {
  const files: Record<string, Uint8Array> = {};
  for (const [i, { path, blob }] of images.entries()) {
    const number = String(i + 1).padStart(2, "0");
    files[`${number}-${slug(path)}.png`] = new Uint8Array(
      await blob.arrayBuffer()
    );
  }
  // Stored, not compressed (PNGs already are), and on this thread: the site's
  // Content-Security-Policy does not allow the blob worker the async version starts.
  return new File([zipSync(files, { level: 0 })], name, {
    type: "application/zip",
  });
}
