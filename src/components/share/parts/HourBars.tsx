import { hourLabel } from "../data/activity";
import { HOUR_BARS_H } from "../data/activity";
import { chartLabel } from "./activityStyles";

// 24 bars, one per hour of the day, with a label every six hours.
export function HourBars({ heights }: { heights: number[] }) {
  return (
    <>
      <div style={{ ...chartLabel, margin: "14px 0 4px" }}>Time of day</div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 2,
          height: HOUR_BARS_H,
        }}
      >
        {heights.map((height, h) => (
          <div
            key={h}
            style={{ flex: 1, height, borderRadius: 2, background: "white" }}
          />
        ))}
      </div>
      <div
        style={{
          position: "relative",
          height: 14,
          marginTop: 3,
          fontSize: 10,
          opacity: 0.85,
        }}
      >
        {[0, 6, 12, 18].map((h) => (
          <span
            key={h}
            style={{ position: "absolute", left: `${(h / 24) * 100}%` }}
          >
            {hourLabel(h)}
          </span>
        ))}
      </div>
    </>
  );
}
