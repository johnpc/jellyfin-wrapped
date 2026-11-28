import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listMusicVideos } from "@/lib/queries";

export function useMusicVideos() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["musicVideos", timeframe],
    queryFn: listMusicVideos,
  });
}
