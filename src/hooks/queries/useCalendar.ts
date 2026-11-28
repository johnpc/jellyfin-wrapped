import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { getCalendarData } from "@/lib/queries";

export function useCalendar() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["calendar", timeframe],
    queryFn: getCalendarData,
  });
}
