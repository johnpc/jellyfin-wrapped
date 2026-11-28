import { useMovies } from "@/hooks/queries/useMovies";
import type { CardProps } from "../types";
import { oldest } from "../data/oldest";
import { SingleItemLayout } from "../layouts/SingleItemLayout";

export function OldestMovieCard({ bg }: CardProps) {
  const { data: movies } = useMovies();
  const movie = oldest(movies ?? [], (m) => m.date);
  if (!movie) return null;
  return (
    <SingleItemLayout
      bg={bg}
      title="Oldest Movie You Watched"
      subtitle="The most vintage film in your history"
      item={movie}
      lines={
        movie.productionYear ? [`Released in ${movie.productionYear}`] : []
      }
    />
  );
}
