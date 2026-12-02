import { createContext } from "react";
import type { TimeframeOption } from "@/state/timeframe";

export type TimeframeContextValue = {
  /** The chosen option; All Time already begins at the first play once that is known. */
  selected: TimeframeOption;
  options: readonly TimeframeOption[];
  /** The day of the first recorded play, once known. */
  firstPlay: Date | null;
  select: (id: string) => void;
};

export const TimeframeContext = createContext<TimeframeContextValue | null>(
  null
);
