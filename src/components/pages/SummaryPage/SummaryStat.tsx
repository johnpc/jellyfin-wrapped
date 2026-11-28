// A big number over its label. Nothing for zero.
export function SummaryStat({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return value > 0 ? (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 26, fontWeight: 800 }}>
        {value.toLocaleString()}
      </div>
      <div style={{ fontSize: 12, opacity: 0.85 }}>{label}</div>
    </div>
  ) : null;
}
