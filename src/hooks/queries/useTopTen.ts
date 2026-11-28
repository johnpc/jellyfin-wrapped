import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listShows } from "@/lib/queries";
import { listTopMovies } from "@/lib/queries/top-movies";

export const useTopTen = () => {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["topTen", timeframe],
    queryFn: async () => {
      const [movies, shows] = await Promise.all([listTopMovies(), listShows()]);
      return {
        movies: movies.slice(0, 10),
        shows: shows.slice(0, 10),
      };
    },
  });
};
