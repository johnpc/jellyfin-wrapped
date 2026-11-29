import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listWatchedOnDate } from "@/lib/queries";

/** What was watched on a date; nothing when there is no date to ask about. */
export function useWatchedOnDate(date: Date | null) {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["watchedOnDate", date?.toISOString() ?? null, timeframe],
    // Resolved rather than disabled: a disabled query stays pending for ever.
    queryFn: () => (date ? listWatchedOnDate(date) : Promise.resolve([])),
  });
}
