import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getUnfinishedShows } from "@/lib/queries";

export function useUnfinishedShows() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["unfinishedShows", timeframe],
    queryFn: getUnfinishedShows,
  });
}
