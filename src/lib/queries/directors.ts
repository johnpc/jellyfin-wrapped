import type { SimpleItemDto } from "./types";
import { rankPeople, type RankedPerson } from "./people";

export const rankDirectors = (
  movies: SimpleItemDto[],
  shows: SimpleItemDto[]
): RankedPerson[] =>
  rankPeople(movies, shows, (person) => person.Type === "Director");
