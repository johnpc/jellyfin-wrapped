import { useMemo } from "react";
import { useWatchedOnDate } from "@/hooks/queries/useWatchedOnDate";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import { getHolidayDatesIn } from "@/lib/holiday-helpers";
import { useTimeframe } from "@/features/timeframe/useTimeframe";
import type { HolidaySection } from "../data/holidays";

// What was watched on each holiday, hidden items left out, holidays with nothing dropped.
export function useHolidaySections(): HolidaySection[] {
  // Same dates as the page, so these are cache hits.
  const { selected } = useTimeframe();
  const dates = useMemo(
    () => getHolidayDatesIn(selected.startDate, selected.endDate),
    [selected]
  );
  const { visible } = useHiddenItems();
  const christmas = useWatchedOnDate(dates.christmas).data;
  const christmasEve = useWatchedOnDate(dates.christmasEve).data;
  const halloween = useWatchedOnDate(dates.halloween).data;
  const valentines = useWatchedOnDate(dates.valentines).data;
  return [
    { label: "Christmas", items: visible(christmas) },
    { label: "Christmas Eve", items: visible(christmasEve) },
    { label: "Halloween", items: visible(halloween) },
    { label: "Valentine's Day", items: visible(valentines) },
  ].filter((s) => s.items.length);
}
