import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listFavoriteDirectors } from "@/lib/queries";

export function useFavoriteDirectors() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["favoriteDirectors", timeframe],
    queryFn: listFavoriteDirectors,
  });
}
