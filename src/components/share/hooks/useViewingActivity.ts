import { useMinutesPlayedPerDay } from "@/hooks/queries/useMinutesPlayedPerDay";
import { useViewingPatterns } from "@/hooks/queries/useViewingPatterns";
import { daysInTimeframe } from "@/lib/days";
import {
  busiestHour,
  CHART_H,
  CHART_W,
  HOUR_BARS_H,
  WEEKDAY_BARS_H,
  dailyChart,
  hourHeights,
  weekdayHeights,
  type DailyChart,
} from "../data/activity";

export type ViewingActivity = {
  daily: DailyChart;
  // Empty when there is no time-of-day / day-of-week data.
  hours: number[];
  weekdays: number[];
  busiest: number | undefined;
};

// Everything the viewing-activity card draws, or null with no plays in the timeframe.
export function useViewingActivity(): ViewingActivity | null {
  const { data: days } = useMinutesPlayedPerDay();
  const { data: patterns } = useViewingPatterns();
  // Every day of the selected timeframe, with 0 on days with no plays.
  const series = daysInTimeframe(days ?? []);
  if (!series.length || !(days ?? []).length) return null;
  const tod = patterns?.timeOfDay ?? [];
  const dow = patterns?.dayOfWeek ?? [];
  return {
    daily: dailyChart(series, CHART_W, CHART_H),
    hours: tod.length ? hourHeights(tod, HOUR_BARS_H) : [],
    weekdays: dow.length ? weekdayHeights(dow, WEEKDAY_BARS_H) : [],
    busiest: busiestHour(tod),
  };
}
