import { useFavoriteDirectors } from "@/hooks/queries/useFavoriteDirectors";
import type { CardProps } from "../types";
import { PeopleLayout } from "../layouts/PeopleLayout";

export function DirectorsCard({ bg }: CardProps) {
  const { data } = useFavoriteDirectors();
  return (
    <PeopleLayout
      bg={bg}
      people={data ?? []}
      title="Your Favorite Directors"
      subtitle="The directors behind the most of what you watched"
    />
  );
}
