// @stateMachine('Share all') React owner: draws every page's card in turn and saves one zip.
import { useEffect, useReducer, useRef, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/session/useSession";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { useLibraryKinds } from "@/hooks/queries/useLibraryKinds";
import { queriesIdle } from "@/lib/queries-idle";
import { captureCard, saveFile } from "@/lib/share";
import { zipImages, zipName, type ZipImage } from "@/lib/share-zip";
import {
  SHARE_ALL_IDLE,
  shareAllReducer,
  type ShareAllState,
} from "@/state/shareAll";
import { visibleStory } from "@/state/story";

export type ShareAll = {
  state: ShareAllState;
  /** Holds the card of the page being drawn. */
  boardRef: RefObject<HTMLDivElement | null>;
  start: () => void;
  close: () => void;
};

/** Owns the Share all machine. */
export function useShareAll(): ShareAll {
  const client = useQueryClient();
  const { session } = useSession();
  const timeframe = useTimeframeKey();
  const { data: kinds } = useLibraryKinds();
  const [state, dispatch] = useReducer(shareAllReducer, SHARE_ALL_IDLE);
  const boardRef = useRef<HTMLDivElement>(null);
  const run = useRef<AbortController>(undefined);

  // Leaving the page cancels, like closing the dialog.
  useEffect(() => () => run.current?.abort(), []);

  const draw = async (
    pages: readonly string[],
    signal: AbortSignal
  ): Promise<void> => {
    const images: ZipImage[] = [];
    for (const path of pages) {
      await queriesIdle(client);
      if (signal.aborted) return;
      const blob = boardRef.current && (await captureCard(boardRef.current));
      if (signal.aborted) return;
      if (blob) images.push({ path, blob });
      flushSync(() => dispatch({ type: "PAGE_DONE" }));
    }
    if (!images.length) throw new Error("No page has an image");
    const username =
      session.status === "signedIn" ? session.username : undefined;
    const zip = await zipImages(images, zipName(username, timeframe));
    if (signal.aborted) return;
    // Every query a page needs carries the timeframe in its key.
    const incomplete = client
      .getQueryCache()
      .findAll({ type: "active" })
      .some(
        ({ state, queryKey }) =>
          state.status === "error" && queryKey.includes(timeframe)
      );
    dispatch({
      type: "ZIPPED",
      result: { zip, count: images.length, incomplete },
    });
    saveFile(zip);
  };

  const start = (): void => {
    if (state.phase === "drawing") return;
    const pages = visibleStory(kinds).map((page) => page.path);
    const controller = new AbortController();
    run.current = controller;
    flushSync(() => dispatch({ type: "START", pages }));
    draw(pages, controller.signal).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      console.error("Share all failed:", error);
      dispatch({ type: "FAILED" });
    });
  };

  const close = (): void => {
    run.current?.abort();
    dispatch({ type: "CLOSE" });
  };

  return { state, boardRef, start, close };
}
