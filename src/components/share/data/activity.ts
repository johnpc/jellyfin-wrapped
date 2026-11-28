import { format, parseISO } from "date-fns";
import { dayLabelFormat, type DayMinutes } from "@/lib/days";
import { CARD_INNER_W } from "@/lib/share-constants";

// Sizes of the charts on the viewing-activity card.
export const CHART_W = CARD_INNER_W;
export const CHART_H = 64;
export const HOUR_BARS_H = 44;
export const WEEKDAY_BARS_H = 38;

export type DailyChart = {
  total: number;
  peak: number;
  // SVG polyline points, one per day, across `width` and up from the bottom of `height`.
  points: string[];
  // Axis labels for the first, middle and last day.
  ticks: string[];
};

// The daily-minutes line chart for every day of the timeframe (oldest first, zeros included).
export function dailyChart(
  series: DayMinutes[],
  width: number,
  height: number
): DailyChart {
  const total = series.reduce((s, d) => s + d.minutes, 0);
  const peak = Math.max(...series.map((d) => d.minutes), 1);
  const points = series.map(
    (d, i) =>
      `${series.length > 1 ? (i / (series.length - 1)) * width : 0},${height - (d.minutes / peak) * height}`
  );
  // Short spans get the day, long spans the month and year.
  const dateFormat = dayLabelFormat(series);
  const ticks = [
    series[0],
    series[Math.floor((series.length - 1) / 2)],
    series[series.length - 1],
  ].map((d) => format(parseISO(d.date), dateFormat));
  return { total, peak, points, ticks };
}

// Bar heights for each of the 24 hours, the busiest at `height`, never under 2px.
export function hourHeights(
  tod: { hour: number; minutes: number }[],
  height: number
): number[] {
  const max = Math.max(...tod.map((d) => d.minutes), 1);
  return Array.from({ length: 24 }, (_, h) =>
    Math.max(2, ((tod.find((d) => d.hour === h)?.minutes ?? 0) / max) * height)
  );
}

// Bar heights for Sunday to Saturday, the busiest at `height`, never under 3px.
export function weekdayHeights(
  dow: { day: number; minutes: number }[],
  height: number
): number[] {
  const max = Math.max(...dow.map((d) => d.minutes), 1);
  return Array.from({ length: 7 }, (_, i) =>
    Math.max(3, ((dow.find((d) => d.day === i)?.minutes ?? 0) / max) * height)
  );
}

// The hour with the most minutes (the earliest on a tie), or undefined with no data.
export function busiestHour(
  tod: { hour: number; minutes: number }[]
): number | undefined {
  const best = tod.reduce((b, d) => (d.minutes > b.minutes ? d : b), {
    hour: 0,
    minutes: -1,
  });
  return best.minutes >= 0 ? best.hour : undefined;
}

// "6 AM", "12 PM": an hour of the day as a label.
export const hourLabel = (hour: number): string =>
  format(new Date(2000, 0, 1, hour), "h a");
