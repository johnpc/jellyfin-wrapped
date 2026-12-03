import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { moviesQuery } from "./catalogQueries";

export function useMovies() {
  return useQuery(moviesQuery(useTimeframeKey()));
}
