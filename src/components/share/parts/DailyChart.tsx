import type { DailyChart as Chart } from "../data/activity";
import { hours } from "../format";
import { CHART_H, CHART_W } from "../data/activity";
import { axisRow, chartLabel } from "./activityStyles";

// Minutes per day as a filled line, with its peak and a three-date axis.
export function DailyChart({ chart }: { chart: Chart }) {
  const line = chart.points.join(" ");
  return (
    <>
      <div
        style={{
          ...chartLabel,
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <span>Daily activity</span>
        <span>peak day {hours(chart.peak)}</span>
      </div>
      <svg
        width={CHART_W}
        height={CHART_H}
        viewBox={`0 0 ${CHART_W} ${CHART_H}`}
        style={{ display: "block" }}
      >
        <polygon
          points={`0,${CHART_H} ${line} ${CHART_W},${CHART_H}`}
          fill="rgba(255,255,255,0.28)"
        />
        <polyline points={line} fill="none" stroke="white" strokeWidth="2" />
      </svg>
      <div style={axisRow}>
        {chart.ticks.map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </>
  );
}
