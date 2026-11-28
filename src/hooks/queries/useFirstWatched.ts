import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getFirstWatched } from "@/lib/queries";

export function useFirstWatched() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["firstWatched", timeframe],
    queryFn: getFirstWatched,
  });
}
