import { useMovies } from "@/hooks/queries/useMovies";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import type { CardProps } from "../types";
import { plural } from "../format";
import { ShareShell } from "../parts/ShareShell";
import { PosterGrid } from "../parts/PosterGrid";

export function MoviesCard({ bg }: CardProps) {
  const { visible } = useHiddenItems();
  const { data } = useMovies();
  const movies = visible(data ?? []);
  if (!movies.length) return null;
  return (
    <ShareShell
      bg={bg}
      center
      title={`You Watched ${plural(movies.length, "Movie", "Movies")}`}
      subtitle="Your complete movie viewing history"
    >
      <PosterGrid items={movies} />
    </ShareShell>
  );
}
