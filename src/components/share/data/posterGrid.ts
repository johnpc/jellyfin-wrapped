import { CARD_INNER_W } from "@/lib/share-constants";

export const POSTER_GAP = 8;

export type PosterGridLayout = {
  cols: number;
  width: number;
  shown: number;
  centred: boolean;
};

// A handful of items get big centred posters, a long list a dense grid of up to `cap`.
export function posterGridLayout(n: number, cap: number): PosterGridLayout {
  const cols = n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : 4;
  const width = Math.min(
    n <= 3 ? 120 : 200,
    Math.floor((CARD_INNER_W - POSTER_GAP * (cols - 1)) / cols)
  );
  const limit = cols === 4 ? cap : n <= 6 ? 6 : cap;
  return { cols, width, shown: Math.min(n, limit), centred: n <= 3 };
}
