import type { NewLibraryItem, SimpleItemDto } from "@/lib/queries";
import { plural } from "../format";

export type NewThisYearSummary = {
  items: SimpleItemDto[];
  subtitle: string;
};

/**
 * What the New This Year card shows: movies, then shows, each in the order they arrived
 * (the page's order), and a count of each. `visible` drops items the user hid.
 */
export function summarizeNewThisYear(
  added: readonly NewLibraryItem[],
  visible: (items: SimpleItemDto[]) => SimpleItemDto[]
): NewThisYearSummary {
  const movies = visible(
    added.filter((e) => e.kind === "movie").map((e) => e.item)
  );
  const shows = visible(
    added.filter((e) => e.kind === "show").map((e) => e.item)
  );
  return {
    items: [...movies, ...shows],
    subtitle: `${plural(movies.length, "movie", "movies")} and ${plural(shows.length, "show", "shows")} joined your library`,
  };
}
