import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listBooks } from "@/lib/queries";

/** The audiobooks listened to in the timeframe, most listened first. */
export function useBooks() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["books", timeframe],
    queryFn: listBooks,
  });
}
