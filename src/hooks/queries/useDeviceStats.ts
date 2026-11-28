import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getDeviceStats } from "@/lib/queries";

export function useDeviceStats() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["deviceStats", timeframe],
    queryFn: getDeviceStats,
  });
}
