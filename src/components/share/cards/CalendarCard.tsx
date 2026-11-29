import { format, min } from "date-fns";
import { useTimeframe } from "@/features/timeframe/useTimeframe";
import { useCalendar } from "@/hooks/queries/useCalendar";
import type { CardProps } from "../types";
import { CALENDAR_WEEKS, calendarStats } from "../data/calendar";
import { ShareShell } from "../parts/ShareShell";
import { CalendarGrid } from "../parts/CalendarGrid";
import { CalendarLegend } from "../parts/CalendarLegend";

export function CalendarCard({ bg }: CardProps) {
  const { data } = useCalendar();
  const { selected } = useTimeframe();
  // Nothing has been watched after today, so the grid stops there.
  const stats = calendarStats(
    data ?? [],
    selected.startDate,
    min([selected.endDate, new Date()])
  );
  if (!stats) return null;
  return (
    <ShareShell
      bg={bg}
      title="Your Viewing Activity"
      subtitle={
        stats.clipped ? `The latest ${CALENDAR_WEEKS} weeks` : "Day by day"
      }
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
