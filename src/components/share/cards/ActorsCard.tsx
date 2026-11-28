import { useFavoriteActors } from "@/hooks/queries/useFavoriteActors";
import type { CardProps } from "../types";
import { PeopleLayout } from "../layouts/PeopleLayout";

export function ActorsCard({ bg }: CardProps) {
  const { data } = useFavoriteActors();
  return (
    <PeopleLayout
      bg={bg}
      people={data ?? []}
      title="Your Favorite Actors"
      subtitle="The performers who appeared most in what you watched"
    />
  );
}
