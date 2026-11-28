// Shape and size of every share image, shared by the capture code, the page chrome and the cards.

// Portrait 9:16, the shape of a phone screen and of a story. Height over width.
export const SHARE_RATIO = 16 / 9;
// The same shape as a CSS aspect-ratio (width / height).
export const SHARE_ASPECT = "9 / 16";

// Purpose-built cards are drawn at 360x640 and captured at 2x.
export const CARD_W = 360;
export const CARD_H = 640;
// Padding on every edge of a card, and the content width it leaves.
export const CARD_PAD = 24;
export const CARD_INNER_W = CARD_W - 2 * CARD_PAD;

// The purple gradient on the Top 10 and Summary cards.
export const CARD_GRADIENT =
  "linear-gradient(160deg, #2D00F7 0%, #6A00FF 55%, #B100E8 100%)";

// Laid out but off screen, so a card can be measured and captured without being seen.
export const OFFSCREEN = {
  position: "fixed",
  left: -10000,
  top: 0,
  pointerEvents: "none",
} as const;
export const OFFSCREEN_CSS =
  "position:fixed;left:-10000px;top:0;pointer-events:none;";
