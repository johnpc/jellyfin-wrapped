import { useShows } from "@/hooks/queries/useShows";
import type { CardProps } from "../types";
import { plural } from "../format";
import { oldest } from "../data/oldest";
import { SingleItemLayout } from "../layouts/SingleItemLayout";

export function OldestShowCard({ bg }: CardProps) {
  const { data: shows } = useShows();
  const show = oldest(shows ?? [], (s) => s.item.date);
  if (!show) return null;
  const year = show.item.productionYear;
  return (
    <SingleItemLayout
      bg={bg}
      title="Oldest Show You Watched"
      subtitle="The most classic series you enjoyed"
      item={show.item}
      lines={[
        ...(year ? [`Released in ${year}`] : []),
        ...(show.episodeCount
          ? [plural(show.episodeCount, "episode", "episodes") + " watched"]
          : []),
      ]}
    />
  );
}
