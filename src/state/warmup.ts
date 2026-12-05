// @stateMachine('Warmup')
// After a timeframe change the page on screen asks for its data first. Only once its
// requests are answered does the warmup load the other pages for that window, so the
// background work never competes with what the user is looking at.

export type WarmupState =
  // The timeframe just changed and nothing is in flight yet: the page on screen is about
  // to ask for its data. (A page whose data is already cached never asks, and then this
  // window is not warmed; its pages load when opened, as before.)
  | { kind: "settling"; timeframe: string }
  // Requests are in flight.
  | { kind: "watching"; timeframe: string }
  // Nothing is in flight any more; the other pages' queries are mounted and load now.
  | { kind: "warming"; timeframe: string };

export type WarmupEvent =
  // The selected timeframe, and how many queries are in flight at that moment.
  | { type: "TIMEFRAME_CHANGED"; timeframe: string; fetching: number }
  // How many queries are in flight now.
  | { type: "FETCHING"; count: number };

/** The loading page already fetched the first window, so the warmup starts warm. */
export const initialWarmup = (timeframe: string): WarmupState => ({
  kind: "warming",
  timeframe,
});

export function warmupReducer(
  state: WarmupState,
  event: WarmupEvent
): WarmupState {
  switch (event.type) {
    case "TIMEFRAME_CHANGED":
      if (event.timeframe === state.timeframe) return state;
      return {
        kind: event.fetching > 0 ? "watching" : "settling",
        timeframe: event.timeframe,
      };
    case "FETCHING":
      if (state.kind === "settling" && event.count > 0)
        return { kind: "watching", timeframe: state.timeframe };
      if (state.kind === "watching" && event.count === 0)
        return { kind: "warming", timeframe: state.timeframe };
      return state;
  }
}
