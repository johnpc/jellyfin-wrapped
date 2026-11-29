import { format } from "date-fns";
import { useMonthlyShowStats } from "@/hooks/queries/useMonthlyShowStats";
import type { CardProps } from "../types";
import { ellipsis, listRow } from "../styles";
import { hours } from "../format";
import { ShareShell } from "../parts/ShareShell";
import { Thumb } from "../parts/Thumb";

export function ShowOfMonthCard({ bg }: CardProps) {
  const { data } = useMonthlyShowStats();
  // A year at most: the latest twelve months.
  const stats = (data ?? []).slice(-12);
  if (!stats.length) return null;
  return (
    <ShareShell
      bg={bg}
      title="Your Top Show Each Month"
      subtitle="The show you watched most in each whole month"
    >
      {stats.map((s) => (
        <div key={s.month.toISOString()} style={listRow(10, 4)}>
          <div style={{ width: 34, fontSize: 14, fontWeight: 800 }}>
            {format(s.month, "MMM")}
          </div>
          <Thumb item={s.topShow.item} w={22} h={33} radius={3} />
          <div style={{ ...ellipsis, flex: 1, minWidth: 0, fontSize: 13 }}>
            {s.topShow.item.name}
          </div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            {hours(s.topShow.watchTimeMinutes)}
          </div>
        </div>
      ))}
    </ShareShell>
  );
}
