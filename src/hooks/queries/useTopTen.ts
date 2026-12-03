import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listTopMovies } from "@/lib/queries/top-movies";
import { showsQuery } from "./catalogQueries";

export const useTopTen = () => {
  const timeframe = useTimeframeKey();
  const client = useQueryClient();
  return useQuery({
    queryKey: ["topTen", timeframe],
    queryFn: async () => {
      const [movies, shows] = await Promise.all([
        listTopMovies(),
        client.ensureQueryData(showsQuery(timeframe)),
      ]);
      return {
        movies: movies.slice(0, 10),
        shows: shows.slice(0, 10),
      };
    },
  });
};
