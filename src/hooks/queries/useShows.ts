import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listShows } from "@/lib/queries";

export function useShows() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["shows", timeframe],
    queryFn: listShows,
  });
}
