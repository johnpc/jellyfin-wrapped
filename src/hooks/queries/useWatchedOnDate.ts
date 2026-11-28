import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listWatchedOnDate } from "@/lib/queries";

export function useWatchedOnDate(date: Date) {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["watchedOnDate", date.toISOString(), timeframe],
    queryFn: () => listWatchedOnDate(date),
    enabled: !!date,
  });
}
