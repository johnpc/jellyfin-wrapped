import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getViewingPatterns } from "@/lib/queries";

export function useViewingPatterns() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["viewingPatterns", timeframe],
    queryFn: getViewingPatterns,
  });
}
