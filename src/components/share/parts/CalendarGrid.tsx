import {
  LEVEL_ALPHA,
  type CalendarCell,
  type MonthLabel,
} from "../data/calendar";
import { daySquare } from "../styles";

// Width of a column: a 10px square and its 2px gap.
const COL = 12;

// Month labels over a week-per-column grid of day squares.
export function CalendarGrid({
  cells,
  months,
}: {
  cells: CalendarCell[];
  months: MonthLabel[];
}) {
  return (
    // Centred, because a short timeframe fills only part of the width.
    <div style={{ alignSelf: "center" }}>
      <div
        style={{
          position: "relative",
          height: 14,
          width: (cells.length / 7) * COL,
        }}
      >
        {months.map((m) => (
          <span
            key={m.col}
            style={{
              position: "absolute",
              left: m.col * COL,
              fontSize: 10,
              opacity: 0.9,
            }}
          >
            {m.text}
          </span>
        ))}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateRows: "repeat(7, 10px)",
          gridAutoFlow: "column",
          gridAutoColumns: "10px",
          gap: 2,
        }}
      >
        {cells.map((c) => (
          <div
            key={c.key}
            style={
              c.level === null
                ? { ...daySquare(0), background: "transparent" }
                : daySquare(LEVEL_ALPHA[c.level])
            }
          />
        ))}
      </div>
    </div>
  );
}
