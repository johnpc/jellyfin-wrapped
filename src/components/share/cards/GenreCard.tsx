import { useMovies } from "@/hooks/queries/useMovies";
import { useShows } from "@/hooks/queries/useShows";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import { getTopGenre } from "@/lib/genre-helpers";
import type { CardProps } from "../types";
import { plural } from "../format";
import { ShareShell } from "../parts/ShareShell";
import { PosterGrid } from "../parts/PosterGrid";

export function GenreCard({ bg }: CardProps) {
  const { visible } = useHiddenItems();
  const { data: movies } = useMovies();
  const { data: shows } = useShows();
  const top = getTopGenre(
    visible(movies ?? []),
    visible((shows ?? []).map((s) => s.item))
  );
  if (!top) return null;
  return (
    <ShareShell
      bg={bg}
      center
      title={`Your Top Genre: ${top.genre}`}
      subtitle={`${plural(top.count, "item", "items")} watched`}
    >
      <PosterGrid items={top.items} cap={8} />
      {top.honorableMentions.length > 0 && (
        <div style={{ fontSize: 13, opacity: 0.95, marginTop: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 2 }}>
            Honorable mentions
          </div>
          {top.honorableMentions
            .map((m) => `${m.genre} (${m.count})`)
            .join(" · ")}
        </div>
      )}
    </ShareShell>
  );
}
