import { useMovies } from "@/hooks/queries/useMovies";
import { useShows } from "@/hooks/queries/useShows";
import { getTopRatedContent } from "@/lib/rating-helpers";
import type { CardProps } from "../types";
import { ellipsis, listRow } from "../styles";
import { ShareShell } from "../parts/ShareShell";
import { Thumb } from "../parts/Thumb";

export function CriticalCard({ bg }: CardProps) {
  const { data: movies } = useMovies();
  const { data: shows } = useShows();
  const top = getTopRatedContent(movies ?? [], shows ?? []);
  if (!top.length) return null;
  return (
    <ShareShell
      bg={bg}
      center
      title="Critically Acclaimed"
      subtitle="Highly-rated titles you watched"
    >
      {top.slice(0, 5).map((c) => (
        <div key={c.item.id} style={listRow(12, 10)}>
          <Thumb item={c.item} w={48} h={72} />
          <div style={{ minWidth: 0 }}>
            <div style={{ ...ellipsis, fontSize: 16, fontWeight: 700 }}>
              {c.item.name}
            </div>
            <div style={{ fontSize: 12, opacity: 0.9 }}>
              {c.type === "movie" ? "Movie" : "TV Show"}
              {c.item.productionYear ? ` · ${c.item.productionYear}` : ""}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
              ★ {c.item.communityRating?.toFixed(1)} / 10
            </div>
          </div>
        </div>
      ))}
    </ShareShell>
  );
}
