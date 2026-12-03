import { rankDirectors } from "@/lib/queries";
import { useRankedPeople } from "./useRankedPeople";

export const useFavoriteDirectors = () =>
  useRankedPeople("favoriteDirectors", rankDirectors);
