import { useContext } from "react";
import {
  TimeframeContext,
  type TimeframeContextValue,
} from "./TimeframeContext";

export function useTimeframe(): TimeframeContextValue {
  const value = useContext(TimeframeContext);
  if (!value)
    throw new Error("useTimeframe must be used inside TimeframeProvider");
  return value;
}

/** Part of every query key: data is cached per timeframe. */
export function useTimeframeKey(): string {
  return useTimeframe().selected.id;
}
