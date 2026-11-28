import type { SimpleItemDto } from "@/lib/queries";
import { POSTER_GAP, posterGridLayout } from "../data/posterGrid";
import { More } from "./More";
import { Thumb } from "./Thumb";

// Posters sized to the number of items: a handful get big posters, a long list gets a dense grid.
export function PosterGrid({
  items,
  cap = 12,
}: {
  items: SimpleItemDto[];
  cap?: number;
}) {
  const { width, shown, centred } = posterGridLayout(items.length, cap);
  return (
    <>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: POSTER_GAP,
          justifyContent: centred ? "center" : "flex-start",
        }}
      >
        {items.slice(0, shown).map((i) => (
          <Thumb key={i.id} item={i} w={width} h={Math.round(width * 1.5)} />
        ))}
      </div>
      <More n={items.length - shown} />
    </>
  );
}
