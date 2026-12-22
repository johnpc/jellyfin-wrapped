import { cardGradient, useHighContrast } from "@/lib/contrast";
import { formatTimeframeRange, type TimeframeOption } from "@/lib/timeframe";
import { CARD_PAD, CARD_W, SHARE_ASPECT } from "@/lib/share-constants";
import { getWatermark } from "@/lib/watermark";
import type { SimpleItemDto } from "@/lib/queries";
import { SummaryPoster } from "./SummaryPoster";
import { SummaryStat } from "./SummaryStat";

export type SummaryCardProps = {
  timeframe: TimeframeOption;
  hours: number;
  topMovie?: SimpleItemDto;
  topShow?: SimpleItemDto;
  movies: number;
  shows: number;
  songs: number;
  /** Corner radius; the share image has square corners. */
  radius?: number;
};

// The summary itself: a 9:16 card, on the page and as its share image.
export function SummaryCard({
  timeframe,
  hours,
  topMovie,
  topShow,
  movies,
  shows,
  songs,
  radius = 24,
}: SummaryCardProps) {
  const watermark = getWatermark();
  const high = useHighContrast();
  return (
    <div
      data-share-contrast={high ? "high" : undefined}
      style={{
        width: "100%",
        maxWidth: CARD_W,
        margin: "0 auto",
        aspectRatio: SHARE_ASPECT,
        boxSizing: "border-box",
        padding: CARD_PAD,
        borderRadius: radius,
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: cardGradient(high),
      }}
    >
      <div>
        <div
          style={{
            fontSize: 13,
            letterSpacing: 2,
            textTransform: "uppercase",
            opacity: 0.85,
          }}
        >
          Jellyfin Wrapped
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 800,
            lineHeight: 1.1,
            marginTop: 4,
          }}
        >
          {timeframe.name}
        </div>
        <div style={{ fontSize: 14, marginTop: 4 }}>
          {formatTimeframeRange(timeframe)}
        </div>
      </div>

      {hours > 0 && (
        <div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1 }}>
            {hours.toLocaleString()}
          </div>
          <div style={{ fontSize: 16, opacity: 0.9 }}>hours watched</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 12 }}>
        <SummaryPoster item={topMovie} label="Top movie" />
        <SummaryPoster item={topShow} label="Top show" />
      </div>

      <div style={{ display: "flex", justifyContent: "space-around" }}>
        <SummaryStat value={movies} label="movies" />
        <SummaryStat value={shows} label="shows" />
        <SummaryStat value={songs} label="songs" />
      </div>

      {watermark && (
        <div style={{ textAlign: "center", fontSize: 12, opacity: 0.7 }}>
          {watermark}
        </div>
      )}
    </div>
  );
}
