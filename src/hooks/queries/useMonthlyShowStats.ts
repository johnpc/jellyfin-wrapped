import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getMonthlyShowStats } from "@/lib/queries";
import { ALL_TIME } from "@/state/timeframe";
import { earliestPlayQuery } from "./catalogQueries";

export function useMonthlyShowStats() {
  const timeframe = useTimeframeKey();
  const client = useQueryClient();
  return useQuery({
    queryKey: ["monthlyShowStats", timeframe],
    queryFn: async () => {
      // Only All Time starts at the first play. Read it from the cache the timeframe already
      // fills; without it the ranking still works, from the timeframe's own start.
      const firstPlay =
        timeframe === ALL_TIME
          ? await client.ensureQueryData(earliestPlayQuery()).catch(() => null)
          : null;
      return getMonthlyShowStats(firstPlay);
    },
  });
}
