import { useLiveTvChannels } from "@/hooks/queries/useLiveTvChannels";
import { formatDuration } from "@/lib/utils";
import type { CardProps } from "../types";
import { plural } from "../format";
import { rankChannels } from "../data/liveTv";
import { ShareShell } from "../parts/ShareShell";
import { BarRow } from "../parts/BarRow";

export function LiveTvCard({ bg }: CardProps) {
  const { data } = useLiveTvChannels();
  const { ranked: channels, total } = rankChannels(data ?? []);
  if (!channels.length) return null;
  return (
    <ShareShell
      bg={bg}
      title={`You Watched ${plural(channels.length, "Live TV Channel", "Live TV Channels")}`}
      subtitle="Your live television viewing"
    >
      <div style={{ margin: "4px 0 22px" }}>
        <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>
          {formatDuration(total)}
        </div>
        <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
          of live TV in total
        </div>
      </div>
      {channels.slice(0, 8).map((c) => (
        <BarRow
          key={c.channelName}
          big={channels.length <= 5}
          label={c.channelName}
          value={c.duration}
          max={channels[0].duration}
          right={formatDuration(c.duration)}
        />
      ))}
    </ShareShell>
  );
}
