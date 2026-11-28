import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listAudio } from "@/lib/queries";

export function useAudio() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["audio", timeframe],
    queryFn: listAudio,
  });
}
