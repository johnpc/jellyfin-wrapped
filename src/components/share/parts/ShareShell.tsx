import type { ReactNode } from "react";
import { getWatermark } from "@/lib/watermark";
import { formatTimeframeRange, getCurrentTimeframe } from "@/lib/timeframe";
import { CARD_H, CARD_PAD, CARD_W } from "@/lib/share-constants";
import { tint, useHighContrast } from "@/lib/contrast";
import { ellipsis } from "../styles";

type ShareShellProps = {
  bg: string;
  title: string;
  subtitle?: string;
  center?: boolean;
  children: ReactNode;
};

// Fixed 360x640 (9:16). 24px of the page's own gradient is left clear on every edge.
export function ShareShell({
  bg,
  title,
  subtitle,
  center,
  children,
}: ShareShellProps) {
  const mark = getWatermark();
  const high = useHighContrast();
  const tf = getCurrentTimeframe();
  return (
    <div
      data-share-contrast={high ? "high" : undefined}
      style={{
        width: CARD_W,
        height: CARD_H,
        boxSizing: "border-box",
        padding: CARD_PAD,
        color: "white",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        textShadow: high ? "none" : "0 1px 2px rgba(0,0,0,0.25)",
        // The page colour with a soft gradient; in high contrast a solid, darker tint.
        background: high
          ? tint(bg, true)
          : `linear-gradient(180deg, rgba(255,255,255,0.14), rgba(0,0,0,0.28)), ${bg}`,
      }}
    >
      <div
        style={{
          fontSize: 11,
          letterSpacing: 2,
          textTransform: "uppercase",
          opacity: 0.9,
          ...ellipsis,
        }}
      >
        Jellyfin Wrapped · {tf.name}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 800,
          lineHeight: 1.12,
          marginTop: 4,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
          {subtitle}
        </div>
      )}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          marginTop: 16,
          display: "flex",
          flexDirection: "column",
          justifyContent: center ? "center" : "flex-start",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
          fontSize: 11,
          opacity: 0.75,
          marginTop: 12,
        }}
      >
        <span>{formatTimeframeRange(tf)}</span>
        {mark && <span>{mark}</span>}
      </div>
    </div>
  );
}
