import { chartLabel } from "./activityStyles";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

// Seven bars, Sunday to Saturday, each with its initial under it.
export function WeekdayBars({ heights }: { heights: number[] }) {
  return (
    <>
      <div style={{ ...chartLabel, margin: "10px 0 4px" }}>Day of week</div>
      <div
        style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 54 }}
      >
        {DAYS.map((l, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div
              style={{
                height: heights[i],
                borderRadius: 3,
                background: "white",
              }}
            />
            <div style={{ fontSize: 10, marginTop: 3, opacity: 0.9 }}>{l}</div>
          </div>
        ))}
      </div>
    </>
  );
}
