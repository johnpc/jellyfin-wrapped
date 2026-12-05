import { usePrefetch } from "@/hooks/usePrefetch";

/**
 * Renders nothing. While mounted it keeps every page's query loaded for the
 * selected timeframe, so after the timeframe changes the other pages are warm
 * by the time they are opened. Queries are keyed by timeframe, so the ones
 * already cached are not fetched again.
 */
export function Warmup(): null {
  usePrefetch();
  return null;
}
