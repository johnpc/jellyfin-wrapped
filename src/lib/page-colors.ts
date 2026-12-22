import { storyPath } from "@/state/story";

const DEFAULT_COLOR = "var(--purple-8)";

// The background of every story page, and of its share image.
const PAGE_COLORS: Record<string, string> = {
  "/TopTen": "var(--purple-8)",
  "/first-watched": "var(--mint-8)",
  "/movies": "var(--purple-8)",
  "/shows": "var(--yellow-8)",
  "/audio": "var(--red-8)",
  "/music-videos": "var(--red-8)",
  "/books": "var(--brown-8)",
  "/actors": "var(--orange-8)",
  "/directors": "var(--jade-8)",
  "/genres": "var(--pink-8)",
  "/tv": "var(--blue-8)",
  "/critically-acclaimed": "var(--cyan-8)",
  "/oldest-movie": "var(--teal-8)",
  "/oldest-show": "var(--lime-8)",
  "/new-this-year": "var(--sky-8)",
  "/holidays": "var(--grass-8)",
  "/minutes-per-day": "var(--amber-8)",
  "/show-of-the-month": "var(--bronze-8)",
  "/unfinished-shows": "var(--plum-8)",
  "/device-stats": "var(--violet-8)",
  "/punch-card": "var(--indigo-8)",
  "/summary": "var(--indigo-8)",
};

/** The background colour of a route; the default purple outside the story. */
export const pageColor = (pathname: string): string =>
  PAGE_COLORS[storyPath(pathname) ?? ""] ?? DEFAULT_COLOR;
