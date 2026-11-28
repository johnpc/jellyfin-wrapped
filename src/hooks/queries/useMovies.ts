import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listMovies } from "@/lib/queries";

export function useMovies() {
  const timeframe = useTimeframeKey();
  return useQuery({ queryKey: ["movies", timeframe], queryFn: listMovies });
}
