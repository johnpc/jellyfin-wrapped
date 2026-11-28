import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  generateTimeframeOptions,
  getCurrentTimeframe,
  setCurrentTimeframe,
} from "@/lib/timeframe";
import { selectTimeframe } from "@/state/timeframe";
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
  const [selected, setSelected] = useState(getCurrentTimeframe);

  const select = useCallback(
    (id: string) => {
      const next = selectTimeframe(options, id);
      // The query layer reads this synchronously; set it before the re-render.
      setCurrentTimeframe(next);
      setSelected(next);
    },
    [options]
  );

  const value = useMemo<TimeframeContextValue>(
    () => ({ selected, options, select }),
    [selected, options, select]
  );
  return <TimeframeContext value={value}>{children}</TimeframeContext>;
}
