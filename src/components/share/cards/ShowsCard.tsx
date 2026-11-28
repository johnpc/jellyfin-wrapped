import { useShows } from "@/hooks/queries/useShows";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import type { CardProps } from "../types";
import { plural } from "../format";
import { ShareShell } from "../parts/ShareShell";
import { PosterGrid } from "../parts/PosterGrid";

export function ShowsCard({ bg }: CardProps) {
  const { visible } = useHiddenItems();
  const { data } = useShows();
  const shows = visible((data ?? []).map((s) => s.item));
  if (!shows.length) return null;
  return (
    <ShareShell
      bg={bg}
      center
      title={`You Watched ${plural(shows.length, "Show", "Shows")}`}
      subtitle="All the TV series you enjoyed this year"
    >
      <PosterGrid items={shows} />
    </ShareShell>
  );
}
