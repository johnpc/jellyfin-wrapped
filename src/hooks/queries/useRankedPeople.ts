import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import type { RankedPerson, SimpleItemDto } from "@/lib/queries";
import { moviesQuery, showsQuery } from "./catalogQueries";

type Rank = (movies: SimpleItemDto[], shows: SimpleItemDto[]) => RankedPerson[];

/** A ranking of people, worked out from the cached movies and shows: no requests of its own. */
export function useRankedPeople(name: string, rank: Rank) {
  const timeframe = useTimeframeKey();
  const client = useQueryClient();
  return useQuery({
    queryKey: [name, timeframe],
    queryFn: async () => {
      const [movies, shows] = await Promise.all([
        client.ensureQueryData(moviesQuery(timeframe)),
        client.ensureQueryData(showsQuery(timeframe)),
      ]);
      return rank(
        movies,
        shows.map((show) => show.item)
      );
    },
  });
}
