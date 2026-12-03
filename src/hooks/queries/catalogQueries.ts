import { queryOptions } from "@tanstack/react-query";
import { getEarliestPlayDate, listMovies, listShows } from "@/lib/queries";

// The watched movies and shows for a timeframe, cached once. Every page built from them
// (Movies, Shows, Top 10, Favorite Actors and Directors) reads this entry rather than
// asking the server again.
export const moviesQuery = (timeframe: string) =>
  queryOptions({ queryKey: ["movies", timeframe], queryFn: listMovies });

export const showsQuery = (timeframe: string) =>
  queryOptions({ queryKey: ["shows", timeframe], queryFn: listShows });

/** The day of the first recorded play. Not tied to a timeframe, so one entry serves them all. */
export const earliestPlayQuery = () =>
  queryOptions({
    queryKey: ["earliestPlay"],
    queryFn: getEarliestPlayDate,
    retry: false,
  });
