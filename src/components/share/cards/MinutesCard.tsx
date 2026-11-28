import type { CardProps } from "../types";
import { hourLabel } from "../data/activity";
import { useViewingActivity } from "../hooks/useViewingActivity";
import { ShareShell } from "../parts/ShareShell";
import { DailyChart } from "../parts/DailyChart";
import { HourBars } from "../parts/HourBars";
import { WeekdayBars } from "../parts/WeekdayBars";

export function MinutesCard({ bg }: CardProps) {
  const activity = useViewingActivity();
  if (!activity) return null;
  const { daily, hours, weekdays, busiest } = activity;
  return (
    <ShareShell
      bg={bg}
      title="Your Viewing Activity"
      subtitle="When you watch the most"
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1 }}>
          {Math.floor(daily.total / 60).toLocaleString()}
        </div>
        <div style={{ fontSize: 14, opacity: 0.9 }}>hours watched</div>
      </div>
      <DailyChart chart={daily} />
      {hours.length > 0 && <HourBars heights={hours} />}
      {weekdays.length > 0 && <WeekdayBars heights={weekdays} />}
      {busiest !== undefined && (
        <div style={{ fontSize: 13, marginTop: 10 }}>
          Most active around {hourLabel(busiest)}
        </div>
      )}
    </ShareShell>
  );
}
