import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";
import { MOVIES, USERS } from "../fixtures/fake-jellyfin/catalog.mjs";
import { rowsFor } from "../fixtures/fake-jellyfin/plays.mjs";

/**
 * How many of the library's movies the fake's first user played last month. The fake dates
 * its holiday plays on the real calendar, so this changes with the month the suite runs in.
 */
export function moviesWatchedLastMonth(now = new Date()): number {
  const month = subMonths(now, 1);
  const from = format(startOfMonth(month), "yyyy-MM-dd 00:00:00");
  const to = format(endOfMonth(month), "yyyy-MM-dd 23:59:59");
  const library = new Set(MOVIES.map((movie) => movie.Id));
  const watched = rowsFor(USERS[0].Id)
    .filter(([, when]) => when >= from && when <= to)
    .map(([, , , itemId]) => itemId)
    .filter((itemId) => library.has(itemId));
  return new Set(watched).size;
}
