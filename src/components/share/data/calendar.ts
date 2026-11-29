import {
  addDays,
  differenceInCalendarDays,
  differenceInCalendarWeeks,
  format,
  startOfDay,
  startOfWeek,
  subWeeks,
} from "date-fns";
import type { CalendarData } from "@/lib/queries";

// The most columns the card holds: a week each, Sunday to Saturday down.
export const CALENDAR_WEEKS = 26;
// Opacity of a day's square for each activity level, from none to the busiest quarter.
export const LEVEL_ALPHA = [0.14, 0.38, 0.58, 0.8, 1];

// A day's square: its level, or null for a day outside the stretch being shown.
export type CalendarCell = { key: string; level: number | null };
export type MonthLabel = { col: number; text: string };

export type CalendarStats = {
  activeDays: number;
  cells: CalendarCell[];
  months: MonthLabel[];
  longestStreak: number;
  busiestDay: string;
  // True when the stretch is longer than the card and only its end is drawn.
  clipped: boolean;
};

// Days with plays, oldest first.
export const activeDays = (data: readonly CalendarData[]): CalendarData[] =>
  data.filter((d) => d.value > 0).sort((a, b) => a.day.localeCompare(b.day));

// Activity level 0-4 by the quartile of the day's value among all active days.
export function levelOf(values: readonly number[]): (v: number) => number {
  const sorted = [...values].sort((a, b) => a - b);
  const q = (p: number) => sorted[Math.floor(sorted.length * p)];
  return (v) =>
    v <= 0 ? 0 : v <= q(0.25) ? 1 : v <= q(0.5) ? 2 : v <= q(0.75) ? 3 : 4;
}

// A month label above the first column of each month.
export function monthLabels(start: Date, weeks: number): MonthLabel[] {
  const months: MonthLabel[] = [];
  for (let c = 0; c < weeks; c++) {
    const d = addDays(start, c * 7);
    if (c === 0 || addDays(start, (c - 1) * 7).getMonth() !== d.getMonth())
      months.push({ col: c, text: format(d, "MMM") });
  }
  // A sliver of a month would collide with the next label.
  if (months.length > 1 && months[1].col < 3) months.shift();
  return months;
}

// The most consecutive calendar days with plays, in days sorted oldest first.
export function longestStreak(days: readonly CalendarData[]): number {
  let streak = 1;
  let best = 1;
  for (let i = 1; i < days.length; i++) {
    const gap = differenceInCalendarDays(
      new Date(days[i].day),
      new Date(days[i - 1].day)
    );
    streak = gap === 1 ? streak + 1 : 1;
    best = Math.max(best, streak);
  }
  return best;
}

// Everything the calendar card draws for the days from `from` to `to`, or null
// when nothing was watched. The figures cover all the data; the grid holds the
// last weeks of it.
export function calendarStats(
  data: readonly CalendarData[],
  from: Date,
  to: Date
): CalendarStats | null {
  const days = activeDays(data);
  if (!days.length) return null;
  const byDay = new Map(days.map((d) => [d.day, d.value]));
  const level = levelOf(days.map((d) => d.value));
  const earliest = startOfWeek(subWeeks(to, CALENDAR_WEEKS - 1));
  const clipped = startOfWeek(from) < earliest;
  const start = clipped ? earliest : startOfWeek(from);
  const weeks = differenceInCalendarWeeks(to, start) + 1;
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const date = addDays(start, i);
    const key = format(date, "yyyy-MM-dd");
    const outside = date < startOfDay(from) || date > to;
    return { key, level: outside ? null : level(byDay.get(key) ?? 0) };
  });
  return {
    activeDays: days.length,
    cells,
    months: monthLabels(start, weeks),
    longestStreak: longestStreak(days),
    busiestDay: days.reduce((a, b) => (b.value > a.value ? b : a)).day,
    clipped,
  };
}
