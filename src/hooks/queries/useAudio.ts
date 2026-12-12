import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listAudio, rankAlbums } from "@/lib/queries";

export function useAudio() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["audio", timeframe],
    queryFn: listAudio,
  });
}

/** The most played albums, worked out from the songs query: no request of its own. */
export function useTopAlbums() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["audio", timeframe],
    queryFn: listAudio,
    select: rankAlbums,
  });
}
