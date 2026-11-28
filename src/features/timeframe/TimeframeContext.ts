import { createContext } from "react";
import type { TimeframeOption } from "@/state/timeframe";

export type TimeframeContextValue = {
  selected: TimeframeOption;
  options: readonly TimeframeOption[];
  select: (id: string) => void;
};

export const TimeframeContext = createContext<TimeframeContextValue | null>(
  null
);
