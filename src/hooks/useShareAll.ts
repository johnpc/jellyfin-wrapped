// @stateMachine('Share all') React owner: draws every page's card in turn and saves one zip.
import { useEffect, useReducer, useRef, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/session/useSession";
import { useTimeframeKey } from "@/features/timeframe/useTimeframe";
import { useViewAs } from "@/features/viewAs/useViewAs";
import { useLibraryKinds } from "@/hooks/queries/useLibraryKinds";
import { queriesIdle } from "@/lib/queries-idle";
import { captureCard, saveFile } from "@/lib/share";
import { zipImages, zipName, type ZipImage } from "@/lib/share-zip";
import {
  SHARE_ALL_IDLE,
  shareAllReducer,
  type ShareAllState,
} from "@/state/shareAll";
import { visibleStory, type MediaKind } from "@/state/story";
import type { ViewedUser } from "@/state/viewAs";

export type ShareAll = {
  state: ShareAllState;
  /** Holds the card of the page being drawn. */
  boardRef: RefObject<HTMLDivElement | null>;
  start: () => void;
  /** Every user's pages, each in a folder of their own (#114). Administrators only. */
  startEveryone: (users: readonly ViewedUser[]) => void;
  close: () => void;
};

/** The folder of a user's images in a zip for everyone. */
export const EVERYONE = "everyone";

const settled = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve));

/** Owns the Share all machine. */
export function useShareAll(): ShareAll {
  const client = useQueryClient();
  const { session } = useSession();
  const timeframe = useTimeframeKey();
  const viewAs = useViewAs();
  const { data: kinds } = useLibraryKinds();
  const [state, dispatch] = useReducer(shareAllReducer, SHARE_ALL_IDLE);
  const boardRef = useRef<HTMLDivElement>(null);
  const run = useRef<AbortController>(undefined);
  // Puts the view back on whoever it was on before drawing everyone.
  const restore = useRef<() => void>(undefined);

  // Leaving the page cancels, like closing the dialog.
  useEffect(
    () => () => {
      run.current?.abort();
      restore.current?.();
    },
    []
  );

  /** Every query a page needs carries the timeframe in its key. */
  const someDataFailed = (): boolean =>
    client
      .getQueryCache()
      .findAll({ type: "active" })
      .some(
        ({ state, queryKey }) =>
          state.status === "error" && queryKey.includes(timeframe)
      );

  const drawPages = async (
    pages: readonly string[],
    signal: AbortSignal,
    folder?: string
  ): Promise<ZipImage[]> => {
    const images: ZipImage[] = [];
    for (const path of pages) {
      await queriesIdle(client);
      if (signal.aborted) return images;
      const blob = boardRef.current && (await captureCard(boardRef.current));
      if (signal.aborted) return images;
      if (blob) images.push({ path, blob, folder });
      flushSync(() => dispatch({ type: "PAGE_DONE" }));
    }
    return images;
  };

  const finish = async (
    images: ZipImage[],
    name: string,
    incomplete: boolean,
    signal: AbortSignal
  ): Promise<void> => {
    if (!images.length) throw new Error("No page has an image");
    const zip = await zipImages(images, name);
    if (signal.aborted) return;
    dispatch({
      type: "ZIPPED",
      result: { zip, count: images.length, incomplete },
    });
    saveFile(zip);
  };

  const draw = async (
    pages: readonly string[],
    signal: AbortSignal
  ): Promise<void> => {
    const images = await drawPages(pages, signal);
    if (signal.aborted) return;
    const name =
      viewAs.state.kind === "other"
        ? viewAs.state.user.name
        : session.status === "signedIn"
          ? session.username
          : undefined;
    await finish(images, zipName(name, timeframe), someDataFailed(), signal);
  };

  const drawEveryone = async (
    users: readonly ViewedUser[],
    signal: AbortSignal
  ): Promise<void> => {
    const images: ZipImage[] = [];
    let incomplete = false;
    for (const [index, user] of users.entries()) {
      // Looking at the user resets the cache; the pages load again for them.
      flushSync(() => viewAs.view(user));
      await settled();
      await queriesIdle(client);
      if (signal.aborted) return;
      const kinds = client.getQueryData<MediaKind[]>(["libraryKinds"]);
      const pages = visibleStory(kinds).map((page) => page.path);
      flushSync(() =>
        dispatch({
          type: "USER",
          pages,
          user: { name: user.name, index, total: users.length },
        })
      );
      images.push(...(await drawPages(pages, signal, user.name)));
      if (signal.aborted) return;
      incomplete ||= someDataFailed();
    }
    restore.current?.();
    restore.current = undefined;
    await finish(images, zipName(EVERYONE, timeframe), incomplete, signal);
  };

  const begin = (
    pages: readonly string[],
    work: (signal: AbortSignal) => Promise<void>
  ): void => {
    if (state.phase === "drawing") return;
    const controller = new AbortController();
    run.current = controller;
    flushSync(() => dispatch({ type: "START", pages }));
    work(controller.signal).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      console.error("Share all failed:", error);
      dispatch({ type: "FAILED" });
    });
  };

  const start = (): void => {
    const pages = visibleStory(kinds).map((page) => page.path);
    begin(pages, (signal) => draw(pages, signal));
  };

  const startEveryone = (users: readonly ViewedUser[]): void => {
    if (state.phase === "drawing") return;
    const before = viewAs.state;
    restore.current = () =>
      before.kind === "other" ? viewAs.view(before.user) : viewAs.back();
    begin([], (signal) => drawEveryone(users, signal));
  };

  const close = (): void => {
    run.current?.abort();
    restore.current?.();
    restore.current = undefined;
    dispatch({ type: "CLOSE" });
  };

  return { state, boardRef, start, startEveryone, close };
}
