import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getMonthlyShowStats } from "@/lib/queries";

export function useMonthlyShowStats() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["monthlyShowStats", timeframe],
    queryFn: getMonthlyShowStats,
  });
}
