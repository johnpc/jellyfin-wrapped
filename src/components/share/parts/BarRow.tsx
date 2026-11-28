import { ellipsis } from "../styles";
import { barPercent } from "../data/bars";
import { Bar } from "./Bar";

type BarRowProps = {
  label: string;
  value: number;
  max: number;
  right?: string;
  big?: boolean;
};

// Horizontal bar with a label above it, for ranked lists.
export function BarRow({ label, value, max, right, big }: BarRowProps) {
  return (
    <div style={{ marginBottom: big ? 18 : 8 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 8,
          fontSize: big ? 18 : 14,
        }}
      >
        <span style={{ ...ellipsis, fontWeight: 600, minWidth: 0 }}>
          {label}
        </span>
        {right && <span style={{ opacity: 0.9, flexShrink: 0 }}>{right}</span>}
      </div>
      <Bar
        percent={barPercent(value, max)}
        height={big ? 12 : 6}
        radius={6}
        marginTop={big ? 6 : 3}
      />
    </div>
  );
}
