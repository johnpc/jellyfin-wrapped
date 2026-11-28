// Bridge between the Timeframe machine (owned by TimeframeProvider) and the
// query layer, which runs outside React and reads the selection synchronously.
import {
  selectTimeframe,
  TIMEFRAME_STORAGE_KEY,
  timeframeOptions,
  type TimeframeOption,
} from "@/state/timeframe";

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
