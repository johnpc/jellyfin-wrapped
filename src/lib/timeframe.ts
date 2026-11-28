// Bridge between the Timeframe machine (owned by TimeframeProvider) and the
// query layer, which runs outside React and reads the selection synchronously.
import {
  selectTimeframe,
  TIMEFRAME_STORAGE_KEY,
  timeframeOptions,
  type TimeframeOption,
} from "@/state/timeframe";
import { format, isSameMonth, isSameYear } from "date-fns";

export type { TimeframeOption } from "@/state/timeframe";

const options = timeframeOptions(new Date());

export const generateTimeframeOptions = (): TimeframeOption[] => options;

const readStoredId = (): string | null => {
  try {
    return sessionStorage.getItem(TIMEFRAME_STORAGE_KEY);
  } catch {
    return null;
  }
};

let currentTimeframe: TimeframeOption = selectTimeframe(
  options,
  readStoredId()
);

export const getCurrentTimeframe = (): TimeframeOption => currentTimeframe;

/** Called by TimeframeProvider only. Persists the choice for this tab. */
export const setCurrentTimeframe = (timeframe: TimeframeOption): void => {
  currentTimeframe = timeframe;
  try {
    sessionStorage.setItem(TIMEFRAME_STORAGE_KEY, timeframe.id);
  } catch {
    // Not persisted; the selection still applies until the page is reloaded.
  }
};

export const formatTimeframeDescription = (
  timeframe: TimeframeOption
): string => timeframe.description;

// Spaces inside a date or name never break across lines, so a long label wraps only at " · " or " – ".
const nb = (text: string): string => text.replace(/ /g, "\u00A0");

// The exact dates a timeframe covers, e.g. "Sep 1 – 30, 2026" or "Oct 17, 2025 – Oct 17, 2026".
export const formatTimeframeRange = (tf: TimeframeOption): string => {
  const { startDate: a, endDate: b } = tf;
  if (isSameMonth(a, b))
    return `${nb(format(a, "MMM d"))} – ${nb(format(b, "d, yyyy"))}`;
  if (isSameYear(a, b))
    return `${nb(format(a, "MMM d"))} – ${nb(format(b, "MMM d, yyyy"))}`;
  return `${nb(format(a, "MMM d, yyyy"))} – ${nb(format(b, "MMM d, yyyy"))}`;
};

// Name and dates together, e.g. "Last Month · Sep 1 – 30, 2026".
export const formatTimeframeLabel = (tf: TimeframeOption): string =>
  `${nb(tf.name)} · ${formatTimeframeRange(tf)}`;
