import { useUnfinishedShows } from "@/hooks/queries/useUnfinishedShows";
import type { CardProps } from "../types";
import { ellipsis, listRow } from "../styles";
import { progressPercent } from "../data/bars";
import { ShareShell } from "../parts/ShareShell";
import { Bar } from "../parts/Bar";
import { More } from "../parts/More";
import { Thumb } from "../parts/Thumb";

const MAX = 6;

export function UnfinishedCard({ bg }: CardProps) {
  const { data } = useUnfinishedShows();
  const rows = data ?? [];
  if (!rows.length) return null;
  return (
    <ShareShell
      bg={bg}
      center
      title="Shows You Started But Haven't Finished"
      subtitle="Series you began watching but haven't completed yet"
    >
      {rows.slice(0, MAX).map((r) => (
        <div key={r.item.id} style={listRow(12, 10)}>
          <Thumb item={r.item} w={40} h={60} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ ...ellipsis, fontSize: 15, fontWeight: 600 }}>
              {r.item.name}
            </div>
            <div style={{ fontSize: 12, opacity: 0.9 }}>
              {r.watchedEpisodes} of {r.totalEpisodes} episodes
            </div>
            <Bar
              percent={progressPercent(r.watchedEpisodes, r.totalEpisodes)}
              height={5}
              radius={3}
              marginTop={4}
            />
          </div>
        </div>
      ))}
      <More n={rows.length - MAX} />
    </ShareShell>
  );
}
