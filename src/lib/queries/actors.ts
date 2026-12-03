import type { SimpleItemDto } from "./types";
import { rankPeople, type RankedPerson } from "./people";

// Jellyfin also credits directors, writers and producers under People.
const PERFORMING = new Set<string>(["Actor", "GuestStar"]);

export const rankActors = (
  movies: SimpleItemDto[],
  shows: SimpleItemDto[]
): RankedPerson[] =>
  rankPeople(movies, shows, (person) => PERFORMING.has(person.Type ?? ""));
