export type UsageRow = { name: string; minutes: number };
export type RankedUsage = UsageRow & { percent: number };

// The four biggest rows, each with its share of the whole (not just of the four).
export function topUsage(rows: UsageRow[]): RankedUsage[] {
  const total = rows.reduce((s, r) => s + r.minutes, 0) || 1;
  return [...rows]
    .sort((a, b) => b.minutes - a.minutes)
    .slice(0, 4)
    .map((r) => ({ ...r, percent: Math.round((r.minutes / total) * 100) }));
}
