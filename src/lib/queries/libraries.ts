import { getUserViewsApi } from "@jellyfin/sdk/lib/utils/api";
import type { MediaKind } from "@/state/story";
import { getAuthenticatedJellyfinApi } from "../jellyfin-api";
import { getCurrentUserId } from "./utils";

const ALL_KINDS: MediaKind[] = [
  "movies",
  "shows",
  "music",
  "musicVideos",
  "liveTv",
  "books",
];

const BY_LIBRARY: Record<string, MediaKind> = {
  movies: "movies",
  tvshows: "shows",
  music: "music",
  musicvideos: "musicVideos",
  livetv: "liveTv",
  books: "books",
};

/**
 * What a user's libraries can hold, from their types. A library of mixed or unknown content
 * could hold anything, so it counts as all of them; one the story has no page for adds nothing.
 */
export const kindsFromViews = (
  types: readonly (string | null | undefined)[]
): MediaKind[] => {
  const kinds = new Set<MediaKind>();
  for (const type of types) {
    if (!type || type === "mixed") ALL_KINDS.forEach((kind) => kinds.add(kind));
    else if (BY_LIBRARY[type]) kinds.add(BY_LIBRARY[type]);
  }
  return ALL_KINDS.filter((kind) => kinds.has(kind));
};

/** The kinds of library this user can see. Throws when they cannot be listed. */
export const getLibraryKinds = async (): Promise<MediaKind[]> => {
  const api = await getAuthenticatedJellyfinApi();
  const userId = await getCurrentUserId();
  const { data } = await getUserViewsApi(api).getUserViews({ userId });
  return kindsFromViews((data.Items ?? []).map((view) => view.CollectionType));
};
