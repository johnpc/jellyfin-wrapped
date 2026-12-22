import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/session/useSession";
import { useMe } from "@/hooks/queries/useMe";
import { setViewedUserId } from "@/lib/jellyfin-api";
import {
  VIEW_OWN,
  viewAsReducer,
  viewedUserId,
  type ViewAsState,
  type ViewedUser,
} from "@/state/viewAs";
import { ViewAsContext, type ViewAsContextValue } from "./ViewAsContext";

/** Queries about the signed-in account itself, which a look at another user leaves alone. */
const ABOUT_ME = new Set<unknown>(["me", "users"]);

// Kept for the tab, like the timeframe, so a reload stays on the same user.
const STORAGE_KEY = "jellyfin-wrapped-view-as";

function storedView(): ViewAsState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const user = raw ? (JSON.parse(raw) as Partial<ViewedUser>) : null;
    return typeof user?.id === "string" && typeof user.name === "string"
      ? { kind: "other", user: { id: user.id, name: user.name } }
      : VIEW_OWN;
  } catch {
    return VIEW_OWN;
  }
}

function storeView(state: ViewAsState): void {
  try {
    if (state.kind === "other")
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.user));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable: the look lasts until the page is left.
  }
}

/**
 * Owns the View as machine. Every query asks `getCurrentUserId` whose data to read, so a
 * change of user resets the cache and the pages load again for that user.
 */
export function ViewAsProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const { data: me } = useMe();
  const [state, dispatch] = useReducer(viewAsReducer, undefined, storedView);
  const viewed = viewedUserId(state);

  // The query layer reads this synchronously, and children's effects run before this
  // provider's, so it is set during render.
  setViewedUserId(viewed);

  useEffect(() => storeView(state), [state]);

  // Signing out ends the look; so does Jellyfin saying the account is no administrator.
  const signedIn = session.status === "signedIn";
  const admin = me?.isAdmin;
  useEffect(() => {
    if (!signedIn || admin === false) dispatch({ type: "BACK" });
  }, [signedIn, admin]);

  // Everything on screen is about someone else now: load it again for them.
  const shown = useRef(viewed);
  useEffect(() => {
    if (shown.current === viewed) return;
    shown.current = viewed;
    void queryClient.resetQueries({
      predicate: (query) => !ABOUT_ME.has(query.queryKey[0]),
    });
  }, [viewed, queryClient]);

  const ownId =
    me?.id ?? (session.status === "signedIn" ? session.userId : undefined);
  const view = useCallback(
    (user: ViewedUser) => dispatch({ type: "VIEW", user, ownId }),
    [ownId]
  );
  const back = useCallback(() => dispatch({ type: "BACK" }), []);

  const value = useMemo<ViewAsContextValue>(
    () => ({ state, view, back }),
    [state, view, back]
  );
  return <ViewAsContext value={value}>{children}</ViewAsContext>;
}
