import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  generateTimeframeOptions,
  getCurrentTimeframe,
  setCurrentTimeframe,
} from "@/lib/timeframe";
import { resolveTimeframe, selectTimeframe } from "@/state/timeframe";
import { useEarliestPlay } from "@/hooks/queries/useEarliestPlay";
import {
  TimeframeContext,
  type TimeframeContextValue,
} from "./TimeframeContext";

/**
 * Owns the Timeframe machine. Every query key includes the selected id, so a
 * change re-runs the queries on screen and caches each window separately.
 */
export function TimeframeProvider({ children }: { children: ReactNode }) {
  const options = generateTimeframeOptions();
  const [chosen, setChosen] = useState(() => getCurrentTimeframe().id);
  const firstPlay = useEarliestPlay();
  const selected = useMemo(
    () => resolveTimeframe(selectTimeframe(options, chosen), firstPlay),
    [options, chosen, firstPlay]
  );

  // The query layer reads this synchronously, and children's effects run before this
  // provider's, so it is set during render.
  if (getCurrentTimeframe() !== selected) setCurrentTimeframe(selected);

  const select = useCallback((id: string) => setChosen(id), []);

  const value = useMemo<TimeframeContextValue>(
    () => ({ selected, options, firstPlay, select }),
    [selected, options, firstPlay, select]
  );
  return <TimeframeContext value={value}>{children}</TimeframeContext>;
}
