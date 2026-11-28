// How the generic share image lays out a page's posters. Pure, so it can be tested without a DOM.

export type WallLayout = {
  // Columns in the grid.
  cols: number;
  // How many posters are shown.
  count: number;
  // Widest a tile may be, in px: one or two posters stay poster-sized instead of filling the card.
  maxTile?: number;
};

// A dense wall for a long list, larger tiles for a few, and a single row for one or two.
export function wallLayout(posters: number): WallLayout {
  if (posters >= 10) return { cols: 4, count: Math.min(posters, 16) };
  if (posters >= 3) return { cols: 3, count: Math.min(posters, 9) };
  return { cols: Math.max(posters, 1), count: posters, maxTile: 180 };
}

// The page width the crop lays its copy out at before scaling it down to the image. At the
// image's own 320-440 px, grids built for a wider screen squeeze to one word per line.
export const CROP_LAYOUT_WIDTH = 720;

// Scale that fits a copy laid out at `layoutWidth` into an image `width` px wide.
export const cropScale = (width: number, layoutWidth: number): number =>
  Math.min(1, width / Math.max(layoutWidth, 1));
