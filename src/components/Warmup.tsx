import { useEffect, useReducer, type ReactElement } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePrefetch } from "@/hooks/usePrefetch";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { initialWarmup, warmupReducer } from "@/state/warmup";

/**
 * Renders nothing. While mounted it keeps every page's query loaded for the
 * selected timeframe. Queries are keyed by timeframe, so the ones already
 * cached are not fetched again.
 */
function Prefetcher(): null {
  usePrefetch();
  return null;
}

/**
 * Loads the other pages' data for the selected timeframe in the background, after the
 * page on screen has its own, so the warmup never competes with what the user is looking
 * at. The first window is already loaded by the loading page.
 */
export function Warmup(): ReactElement | null {
  const timeframe = useTimeframeKey();
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(warmupReducer, timeframe, initialWarmup);

  useEffect(() => {
    dispatch({
      type: "TIMEFRAME_CHANGED",
      timeframe,
      fetching: queryClient.isFetching(),
    });
  }, [timeframe, queryClient]);

  // The cache reports every start and end of a request in order, so the reducer sees the
  // page's request begin before it sees the cache go quiet.
  useEffect(
    () =>
      queryClient.getQueryCache().subscribe(() => {
        dispatch({ type: "FETCHING", count: queryClient.isFetching() });
      }),
    [queryClient]
  );

  // Mounted only for the window the machine has cleared. In the very render that changes
  // the timeframe the machine still names the old one, so the prefetcher's queries never
  // switch to the new window alongside the page's.
  return state.kind === "warming" && state.timeframe === timeframe ? (
    <Prefetcher />
  ) : null;
}
