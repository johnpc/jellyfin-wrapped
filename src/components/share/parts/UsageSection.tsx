import { sectionLabel } from "../styles";
import { topUsage, type UsageRow } from "../data/usage";
import { BarRow } from "./BarRow";

// A labelled group of usage bars (devices, apps, systems). Nothing when there are no rows.
export function UsageSection({
  label,
  rows,
}: {
  label: string;
  rows: UsageRow[];
}) {
  const ranked = topUsage(rows);
  if (!ranked.length) return null;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={sectionLabel}>{label}</div>
      {ranked.map((r) => (
        <BarRow
          key={r.name}
          label={r.name}
          value={r.minutes}
          max={ranked[0].minutes}
          right={`${r.percent}%`}
        />
      ))}
    </div>
  );
}
