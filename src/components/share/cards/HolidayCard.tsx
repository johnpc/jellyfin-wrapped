import type { CardProps } from "../types";
import { HOLIDAY_ROW, holidayPosterWidth } from "../data/holidays";
import { useHolidaySections } from "../hooks/useHolidaySections";
import { ShareShell } from "../parts/ShareShell";
import { Thumb } from "../parts/Thumb";

export function HolidayCard({ bg }: CardProps) {
  const sections = useHolidaySections();
  if (!sections.length) return null;
  const w = holidayPosterWidth(sections);
  return (
    <ShareShell
      bg={bg}
      center
      undated
      title="What You Watched on Holidays"
      subtitle="Your viewing on special occasions"
    >
      {sections.map((s) => (
        <div key={s.label} style={{ marginBottom: 12 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 14,
              fontWeight: 700,
              marginBottom: 5,
            }}
          >
            <span>{s.label}</span>
            {s.items.length > HOLIDAY_ROW && (
              <span style={{ fontWeight: 400, opacity: 0.9 }}>
                and {s.items.length - HOLIDAY_ROW} more
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {s.items.slice(0, HOLIDAY_ROW).map((i) => (
              <Thumb key={i.id} item={i} w={w} h={Math.round(w * 1.5)} />
            ))}
          </div>
        </div>
      ))}
    </ShareShell>
  );
}
