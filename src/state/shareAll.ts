// @stateMachine('Share all')
// Downloading every page's image: idle → drawing(pages, done) → ready(zip) / failed → idle on
// close. One page is drawn at a time; `done` pages are behind it. Closing while drawing cancels.
// An administrator can draw every user in turn (#114): USER names the next one and their pages.

export type ShareAllResult = {
  zip: File;
  /** How many images are in the zip. Pages with nothing to show have none. */
  count: number;
  /** Some data failed to load, so pages may be missing. */
  incomplete: boolean;
};

/** Whose pages are being drawn, when it is not only the signed-in user's. */
export type DrawnUser = { name: string; index: number; total: number };

export type ShareAllState =
  | { phase: "idle" }
  | {
      phase: "drawing";
      pages: readonly string[];
      done: number;
      user?: DrawnUser;
    }
  | ({ phase: "ready" } & ShareAllResult)
  | { phase: "failed" };

export type ShareAllEvent =
  | { type: "START"; pages: readonly string[] }
  | { type: "USER"; pages: readonly string[]; user: DrawnUser }
  | { type: "PAGE_DONE" }
  | { type: "ZIPPED"; result: ShareAllResult }
  | { type: "FAILED" }
  | { type: "CLOSE" };

export const SHARE_ALL_IDLE: ShareAllState = { phase: "idle" };

export function shareAllReducer(
  state: ShareAllState,
  event: ShareAllEvent
): ShareAllState {
  if (event.type === "CLOSE") return SHARE_ALL_IDLE;
  if (event.type === "START")
    return state.phase === "drawing"
      ? state
      : { phase: "drawing", pages: event.pages, done: 0 };
  // Everything else is news about a drawing in progress.
  if (state.phase !== "drawing") return state;
  switch (event.type) {
    case "USER":
      return {
        phase: "drawing",
        pages: event.pages,
        done: 0,
        user: event.user,
      };
    case "PAGE_DONE":
      return { ...state, done: Math.min(state.done + 1, state.pages.length) };
    case "ZIPPED":
      return { phase: "ready", ...event.result };
    case "FAILED":
      return { phase: "failed" };
  }
}

/** The page whose card is on the drawing board now. */
export const pageBeingDrawn = (state: ShareAllState): string | undefined =>
  state.phase === "drawing" ? state.pages[state.done] : undefined;
