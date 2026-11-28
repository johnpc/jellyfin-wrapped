import { LEVEL_ALPHA } from "../data/calendar";
import { daySquare } from "../styles";

// "Less ▢▢▢▢▢ More" under the calendar.
export function CalendarLegend() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 3,
        marginTop: 8,
        fontSize: 10,
        opacity: 0.9,
      }}
    >
      <span style={{ marginRight: 3 }}>Less</span>
      {LEVEL_ALPHA.map((a) => (
        <div key={a} style={daySquare(a)} />
      ))}
      <span style={{ marginLeft: 3 }}>More</span>
    </div>
  );
}
