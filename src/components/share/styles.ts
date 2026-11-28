// Inline styles shared by the share cards. Inline, because the capture copies computed styles.

export const ellipsis = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

export const centered = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  gap: 10,
} as const;

// A thumbnail beside a title and a few lines of detail.
export const listRow = (gap: number, marginBottom: number) =>
  ({ display: "flex", alignItems: "center", gap, marginBottom }) as const;

// Small uppercase label above a section of a card.
export const sectionLabel = {
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 1,
  textTransform: "uppercase",
  opacity: 0.9,
  marginBottom: 6,
} as const;

// One day of the activity calendar, at the given opacity of white.
export const daySquare = (alpha: number) =>
  ({
    width: 10,
    height: 10,
    borderRadius: 2,
    background: `rgba(255,255,255,${alpha})`,
  }) as const;
