import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listNewThisYear } from "@/lib/queries";

export function useNewThisYear() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["newThisYear", timeframe],
    queryFn: listNewThisYear,
  });
}
