import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listLiveTvChannels } from "@/lib/queries";

export function useLiveTvChannels() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["liveTvChannels", timeframe],
    queryFn: listLiveTvChannels,
  });
}
