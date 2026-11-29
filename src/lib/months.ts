import { endOfDay, endOfMonth, startOfDay, startOfMonth } from "date-fns";

/** Whether all of `month` lies in the days from `start` to `end`. */
export function isWholeMonth(month: Date, start: Date, end: Date): boolean {
  return (
    startOfMonth(month) >= startOfDay(start) &&
    endOfMonth(month) <= endOfDay(end)
  );
}
