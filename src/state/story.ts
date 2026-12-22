// @stateMachine('Story order')
// The wrapped "story": one ordered list of pages. Previous/Next buttons, the
// side navigation and keyboard arrows all derive from this list, so the order
// can never drift between them.

/** What a user's libraries can hold, which decides the pages worth showing them. */
export type MediaKind =
  | "movies"
  | "shows"
  | "music"
  | "musicVideos"
  | "liveTv"
  | "books";

/** A page is shown when the user can see at least one of `requires`; none listed means always. */
export type StoryPage = {
  path: string;
  name: string;
  requires: readonly MediaKind[];
};

const page = (
  path: string,
  name: string,
  ...requires: MediaKind[]
): StoryPage => ({ path, name, requires });

export const STORY: readonly StoryPage[] = [
  page("/TopTen", "Top 10", "movies", "shows"),
  page("/first-watched", "First Watched", "movies", "shows"),
  page("/movies", "Movies", "movies"),
  page("/shows", "TV Shows", "shows"),
  page("/audio", "Music", "music"),
  page("/music-videos", "Music Videos", "musicVideos"),
  page("/books", "Books", "books"),
  page("/actors", "Favorite Actors", "movies", "shows"),
  page("/directors", "Favorite Directors", "movies", "shows"),
  page("/genres", "Genres", "movies", "shows"),
  page("/tv", "Live TV", "liveTv"),
  page("/critically-acclaimed", "Critically Acclaimed", "movies", "shows"),
  page("/oldest-movie", "Oldest Movie", "movies"),
  page("/oldest-show", "Oldest Show", "shows"),
  page("/new-this-year", "New This Year", "movies", "shows"),
  page("/holidays", "Holiday Watching", "movies", "shows"),
  page("/minutes-per-day", "Minutes Per Day"),
  page("/show-of-the-month", "Show of the Month", "shows"),
  page("/unfinished-shows", "Unfinished Shows", "shows"),
  page("/device-stats", "Device Stats"),
  page("/punch-card", "Activity Calendar"),
  page("/summary", "Summary"),
];

/** The pages worth showing a user with these libraries. All of them until the libraries are known. */
export function visibleStory(
  kinds: readonly MediaKind[] | undefined
): StoryPage[] {
  return STORY.filter(
    (entry) =>
      !kinds ||
      entry.requires.length === 0 ||
      entry.requires.some((kind) => kinds.includes(kind))
  );
}

/** Where the story starts after loading, and where "Start over" goes after the last page. */
export const STORY_START = STORY[0].path;

/** The first page this user can see. */
export const storyStart = (kinds: readonly MediaKind[] | undefined): string =>
  visibleStory(kinds)[0].path;
export const STORY_EXIT = "/";

/** The story's own spelling of a route, or undefined outside the story. */
export const storyPath = (pathname: string): string | undefined =>
  STORY.find((entry) => entry.path.toLowerCase() === pathname.toLowerCase())
    ?.path;

export type StoryPosition =
  | { kind: "outside" }
  | {
      kind: "inside";
      index: number;
      previous: string | undefined;
      next: string;
      isLast: boolean;
    };

/**
 * Position of a route in the story. Paths compare case-insensitively (the router does too).
 * Previous and next skip pages hidden for these libraries; a hidden page opened directly
 * still sits in its place.
 */
export function storyPosition(
  pathname: string,
  kinds?: readonly MediaKind[]
): StoryPosition {
  const index = STORY.findIndex(
    (entry) => entry.path.toLowerCase() === pathname.toLowerCase()
  );
  if (index < 0) return { kind: "outside" };
  const shown = new Set(visibleStory(kinds).map((entry) => entry.path));
  const previous = STORY.slice(0, index)
    .reverse()
    .find((entry) => shown.has(entry.path));
  const next = STORY.slice(index + 1).find((entry) => shown.has(entry.path));
  return {
    kind: "inside",
    index,
    previous: previous?.path,
    next: next?.path ?? STORY_EXIT,
    isLast: !next,
  };
}

const OTHER_PAGES: Record<string, string> = {
  "/": "Welcome",
  "/configure": "Connect to Jellyfin",
  "/loading": "Loading your stats",
};

/** The name of a route, for the browser tab and the screen reader announcement. */
export function pageName(pathname: string): string {
  const lower = pathname.toLowerCase();
  const story = STORY.find((entry) => entry.path.toLowerCase() === lower);
  return story?.name ?? OTHER_PAGES[lower] ?? "Jellyfin Wrapped";
}
