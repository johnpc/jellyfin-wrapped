// @stateMachine('Timeframe')
// Which window of time the review covers. One selected option out of a fixed
// list; every query key includes its id, so switching is instant and cached.

import {
  differenceInCalendarDays,
  endOfMonth,
  endOfYear,
  format,
  startOfDay,
  startOfMonth,
  startOfYear,
  subMonths,
  subYears,
} from "date-fns";

export interface TimeframeOption {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  description: string;
}

export const ALL_TIME = "all-time";

export const TIMEFRAME_STORAGE_KEY = "jellyfin-wrapped-timeframe";

const span = (from: Date, to: Date): string =>
  `${format(from, "MMM yyyy")} - ${format(to, "MMM yyyy")}`;

/** Every option the user can pick, relative to `now`. The first is the default. */
export function timeframeOptions(now: Date): TimeframeOption[] {
  const lastYear = subYears(now, 1);
  const last6 = subMonths(now, 6);
  const last3 = subMonths(now, 3);
  const lastMonth = subMonths(now, 1);
  const options: TimeframeOption[] = [
    {
      id: "last-12-months",
      name: "Last 12 Months",
      startDate: lastYear,
      endDate: now,
      description: span(lastYear, now),
    },
    {
      id: "last-6-months",
      name: "Last 6 Months",
      startDate: last6,
      endDate: now,
      description: span(last6, now),
    },
    {
      id: "last-3-months",
      name: "Last 3 Months",
      startDate: last3,
      endDate: now,
      description: span(last3, now),
    },
    {
      id: "last-month",
      name: "Last Month",
      startDate: startOfMonth(lastMonth),
      endDate: endOfMonth(lastMonth),
      description: format(lastMonth, "MMMM yyyy"),
    },
    {
      id: "current-month",
      name: "Current Month",
      startDate: startOfMonth(now),
      endDate: now,
      description: format(now, "MMMM yyyy"),
    },
  ];
  for (let i = 1; i <= 3; i++) {
    const year = now.getFullYear() - i;
    options.push({
      id: `year-${year}`,
      name: `${year}`,
      startDate: startOfYear(new Date(year, 0, 1)),
      endDate: endOfYear(new Date(year, 0, 1)),
      description: `Full Year ${year}`,
    });
  }
  // The start is a date long before any history; `resolveTimeframe` moves it to the first play.
  options.push({
    id: ALL_TIME,
    name: "All Time",
    startDate: new Date(2000, 0, 1),
    endDate: now,
    description: "Everything on record",
  });
  return options;
}

/** All Time begins at the first play, once that is known. Other options are returned as they are. */
export function resolveTimeframe(
  option: TimeframeOption,
  firstPlay: Date | null
): TimeframeOption {
  if (option.id !== ALL_TIME || !firstPlay) return option;
  return {
    ...option,
    startDate: startOfDay(firstPlay),
    description: `Since ${format(firstPlay, "MMM yyyy")}`,
  };
}

const LATE_AFTER_DAYS = 14;

/** Whether the history begins noticeably after the option's start, so the review looks short. */
export function historyStartsLate(
  option: TimeframeOption,
  firstPlay: Date | null
): boolean {
  if (option.id === ALL_TIME || !firstPlay) return false;
  return (
    differenceInCalendarDays(firstPlay, option.startDate) > LATE_AFTER_DAYS
  );
}

/** The option with that id, or the default when the id is unknown or missing. */
export function selectTimeframe(
  options: readonly TimeframeOption[],
  id: string | null | undefined
): TimeframeOption {
  return options.find((option) => option.id === id) ?? options[0];
}
