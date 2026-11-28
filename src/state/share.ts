// @stateMachine('Share')
// Sharing a page: idle → rendering → ready(image) / failed → idle on close.
// The image is rendered first and shared on a second tap, because iOS only allows
// navigator.share() right after a tap and rendering can take a few seconds.

export type ShareImage = { blob: Blob; url: string };

export type ShareState =
  | { phase: "idle" }
  | { phase: "rendering" }
  | { phase: "ready"; image: ShareImage }
  | { phase: "failed" };

export type ShareEvent =
  | { type: "START" }
  | { type: "RENDERED"; image: ShareImage }
  | { type: "FAILED" }
  | { type: "CLOSE" };

export const SHARE_IDLE: ShareState = { phase: "idle" };

export function shareReducer(state: ShareState, event: ShareEvent): ShareState {
  switch (event.type) {
    case "START":
      return state.phase === "rendering" ? state : { phase: "rendering" };
    case "RENDERED":
      return state.phase === "rendering"
        ? { phase: "ready", image: event.image }
        : state;
    case "FAILED":
      return state.phase === "rendering" ? { phase: "failed" } : state;
    case "CLOSE":
      return SHARE_IDLE;
  }
}

/** The dialog is open once there is an image or an error to show. */
export const isShareDialogOpen = (state: ShareState): boolean =>
  state.phase === "ready" || state.phase === "failed";
