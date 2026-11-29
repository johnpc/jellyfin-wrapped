import {
  getChristmas,
  getHalloween,
  getValentinesDay,
} from "date-fns-holiday-us";
import { addDays, endOfDay, startOfDay } from "date-fns";

// The latest occurrence of each holiday from `start` to `end`, whole days
// included, or null for a holiday that does not fall in that stretch.
export function getHolidayDatesIn(start: Date, end: Date) {
  const from = startOfDay(start);
  const to = endOfDay(end);
  const latest = (
    holiday: (year: number) => Date,
    daysBefore = 0
  ): Date | null => {
    for (let year = to.getFullYear(); year >= from.getFullYear(); year--) {
      const date = addDays(holiday(year), -daysBefore);
      if (date >= from && date <= to) return date;
    }
    return null;
  };

  return {
    christmas: latest(getChristmas),
    christmasEve: latest(getChristmas, 1),
    halloween: latest(getHalloween),
    valentines: latest(getValentinesDay),
  };
}
