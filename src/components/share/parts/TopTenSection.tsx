import { formatWatchTime } from "@/lib/time-helpers";
import type { SimpleItemDto } from "@/lib/queries";
import { ellipsis } from "../styles";

export type TopTenRow = { item: SimpleItemDto; playbackTime?: number };

// A numbered list of up to ten titles with their watch time, under a heading.
export function TopTenSection({
  heading,
  rows,
}: {
  heading: string;
  rows: TopTenRow[];
}) {
  if (rows.length === 0) return null;
  return (
    <div style={{ marginTop: 14 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: 1,
          textTransform: "uppercase",
          marginBottom: 6,
        }}
      >
        {heading}
      </div>
      {rows.slice(0, 10).map((r, i) => (
        <div
          key={r.item.id ?? i}
          style={{ display: "flex", gap: 8, fontSize: 12, lineHeight: "20px" }}
        >
          <span style={{ width: 18, textAlign: "right", opacity: 0.7 }}>
            {i + 1}
          </span>
          <span style={{ flex: 1, minWidth: 0, ...ellipsis }}>
            {r.item.name}
          </span>
          {r.playbackTime ? (
            <span style={{ opacity: 0.8 }}>
              {formatWatchTime(r.playbackTime / 60)}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
