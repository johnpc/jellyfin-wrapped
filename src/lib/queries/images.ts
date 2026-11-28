import { ImageType } from "@jellyfin/sdk/lib/generated-client";

/**
 * The Primary image of an item. Jellyfin serves images without a token, so the
 * URL is a pure function of the server and the id and needs no request.
 */
export const imageUrl = (serverUrl: string, id: string): string => {
  const params = new URLSearchParams({
    maxWidth: "300",
    width: "300",
    quality: "90",
  });
  return `${serverUrl}/Items/${encodeURIComponent(id)}/Images/${ImageType.Primary}?${params.toString()}`;
};
