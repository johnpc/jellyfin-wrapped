import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { showsQuery } from "./catalogQueries";

export function useShows() {
  return useQuery(showsQuery(useTimeframeKey()));
}
