import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getMinutesPlayedPerDay } from "@/lib/queries";

export function useMinutesPlayedPerDay() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["minutesPlayedPerDay", timeframe],
    queryFn: getMinutesPlayedPerDay,
  });
}
