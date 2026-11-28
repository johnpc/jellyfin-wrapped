// @stateMachine('Share') React owner: renders a page image, then shares or saves it.
import { useEffect, useMemo, useReducer } from "react";
import { useLocation } from "react-router-dom";
import { makeFile, warmShare } from "@/lib/share";
import {
  isShareDialogOpen,
  SHARE_IDLE,
  shareReducer,
  type ShareState,
} from "@/state/share";

// Long enough after the page opens that encoding the fonts does not compete with its first paint.
const FONT_WARM_DELAY_MS = 2000;

export type ShareDialog = {
  state: ShareState;
  open: boolean;
  file: File | null;
  start: () => void;
  close: () => void;
};

/** Owns the Share machine for one page's Share button. */
export function useShareDialog(capture: () => Promise<Blob>): ShareDialog {
  const { pathname } = useLocation();
  const [state, dispatch] = useReducer(shareReducer, SHARE_IDLE);

  // Encode the fonts once in the background so the first share is not slower than the rest.
  useEffect(() => {
    const t = setTimeout(warmShare, FONT_WARM_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const image = state.phase === "ready" ? state.image : null;
  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  const file = useMemo(
    () =>
      image
        ? makeFile(image.blob, `wrapped${pathname.replace(/\W+/g, "-")}.png`)
        : null,
    [image, pathname]
  );

  const start = (): void => {
    if (state.phase === "rendering") return;
    dispatch({ type: "START" });
    capture()
      .then((blob) =>
        dispatch({
          type: "RENDERED",
          image: { blob, url: URL.createObjectURL(blob) },
        })
      )
      .catch((error: unknown) => {
        console.error("Share render failed:", error);
        dispatch({ type: "FAILED" });
      });
  };

  return {
    state,
    open: isShareDialogOpen(state),
    file,
    start,
    close: () => dispatch({ type: "CLOSE" }),
  };
}
