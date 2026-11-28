import { getWatermark } from "@/lib/watermark";
import { CARD_GRADIENT, CARD_H, CARD_PAD, CARD_W } from "@/lib/share-constants";
import { TopTenSection, type TopTenRow } from "../parts/TopTenSection";

type TopTenShareCardProps = {
  movies: TopTenRow[];
  shows: TopTenRow[];
  subtitle: string;
};

// 360x640 card, rendered off screen and captured when the Share button is used.
export function TopTenShareCard({
  movies,
  shows,
  subtitle,
}: TopTenShareCardProps) {
  const mark = getWatermark();
  return (
    <div
      style={{
        width: CARD_W,
        height: CARD_H,
        boxSizing: "border-box",
        padding: CARD_PAD,
        color: "white",
        display: "flex",
        flexDirection: "column",
        background: CARD_GRADIENT,
      }}
    >
      <div
        style={{
          fontSize: 12,
          letterSpacing: 2,
          textTransform: "uppercase",
          opacity: 0.85,
        }}
      >
        Jellyfin Wrapped
      </div>
      <div
        style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1, marginTop: 4 }}
      >
        Your Top 10
      </div>
      <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>
        {subtitle}
      </div>
      <TopTenSection heading="Movies" rows={movies} />
      <TopTenSection heading="Shows" rows={shows} />
      {mark && (
        <div style={{ marginTop: "auto", fontSize: 12, opacity: 0.7 }}>
          {mark}
        </div>
      )}
    </div>
  );
}
