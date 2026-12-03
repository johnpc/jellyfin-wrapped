// @stateMachine('Story order')
// The wrapped "story": one ordered list of pages. Previous/Next buttons, the
// side navigation and keyboard arrows all derive from this list, so the order
// can never drift between them.

export type StoryPage = { path: string; name: string };

export const STORY: readonly StoryPage[] = [
  { path: "/TopTen", name: "Top 10" },
  { path: "/first-watched", name: "First Watched" },
  { path: "/movies", name: "Movies" },
  { path: "/shows", name: "TV Shows" },
  { path: "/audio", name: "Music" },
  { path: "/music-videos", name: "Music Videos" },
  { path: "/actors", name: "Favorite Actors" },
  { path: "/directors", name: "Favorite Directors" },
  { path: "/genres", name: "Genres" },
  { path: "/tv", name: "Live TV" },
  { path: "/critically-acclaimed", name: "Critically Acclaimed" },
  { path: "/oldest-movie", name: "Oldest Movie" },
  { path: "/oldest-show", name: "Oldest Show" },
  { path: "/new-this-year", name: "New This Year" },
  { path: "/holidays", name: "Holiday Watching" },
  { path: "/minutes-per-day", name: "Minutes Per Day" },
  { path: "/show-of-the-month", name: "Show of the Month" },
  { path: "/unfinished-shows", name: "Unfinished Shows" },
  { path: "/device-stats", name: "Device Stats" },
  { path: "/punch-card", name: "Activity Calendar" },
  { path: "/summary", name: "Summary" },
];

/** Where the story starts after loading, and where "Start over" goes after the last page. */
export const STORY_START = STORY[0].path;
export const STORY_EXIT = "/";

export type StoryPosition =
  | { kind: "outside" }
  | {
      kind: "inside";
      index: number;
      previous: string | undefined;
      next: string;
      isLast: boolean;
    };

/** Position of a route in the story. Paths compare case-insensitively (the router does too). */
export function storyPosition(pathname: string): StoryPosition {
  const index = STORY.findIndex(
    (page) => page.path.toLowerCase() === pathname.toLowerCase()
  );
  if (index < 0) return { kind: "outside" };
  const isLast = index === STORY.length - 1;
  return {
    kind: "inside",
    index,
    previous: index > 0 ? STORY[index - 1].path : undefined,
    next: isLast ? STORY_EXIT : STORY[index + 1].path,
    isLast,
  };
}
