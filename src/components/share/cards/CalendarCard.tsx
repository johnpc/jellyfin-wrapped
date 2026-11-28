import { format } from "date-fns";
import { useCalendar } from "@/hooks/queries/useCalendar";
import type { CardProps } from "../types";
import { calendarStats } from "../data/calendar";
import { ShareShell } from "../parts/ShareShell";
import { CalendarGrid } from "../parts/CalendarGrid";
import { CalendarLegend } from "../parts/CalendarLegend";

export function CalendarCard({ bg }: CardProps) {
  const { data } = useCalendar();
  const stats = calendarStats(data ?? [], new Date());
  if (!stats) return null;
  return (
    <ShareShell
      bg={bg}
      title="Your Viewing Activity"
      undated
      subtitle="The last 26 weeks"
    >
      <CalendarGrid cells={stats.cells} months={stats.months} />
      <CalendarLegend />
      <div style={{ marginTop: 24 }}>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1 }}>
          {stats.activeDays.toLocaleString()}
        </div>
        <div style={{ fontSize: 14, opacity: 0.9 }}>
          days you watched something
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, marginTop: 24 }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>
            {stats.longestStreak}
          </div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>day longest streak</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>
            {format(new Date(stats.busiestDay), "MMM d")}
          </div>
          <div style={{ fontSize: 12, opacity: 0.9 }}>most active day</div>
        </div>
      </div>
    </ShareShell>
  );
}
