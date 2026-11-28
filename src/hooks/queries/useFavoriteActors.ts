import { useQuery } from "@tanstack/react-query";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { listFavoriteActors } from "@/lib/queries";

export function useFavoriteActors() {
  const timeframe = useTimeframeKey();
  return useQuery({
    queryKey: ["favoriteActors", timeframe],
    queryFn: listFavoriteActors,
  });
}
