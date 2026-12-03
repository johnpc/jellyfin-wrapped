import { rankActors } from "@/lib/queries";
import { useRankedPeople } from "./useRankedPeople";

export const useFavoriteActors = () =>
  useRankedPeople("favoriteActors", rankActors);
