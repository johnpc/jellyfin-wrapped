import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import {
  HIDDEN_ITEMS_STORAGE_KEY,
  hiddenItemsReducer,
  parseHiddenItems,
  serializeHiddenItems,
  visibleItems,
} from "@/state/hiddenItems";
import {
  HiddenItemsContext,
  type HiddenItemsContextValue,
} from "./HiddenItemsContext";

const load = () => {
  try {
    return parseHiddenItems(localStorage.getItem(HIDDEN_ITEMS_STORAGE_KEY));
  } catch {
    return parseHiddenItems(null);
  }
};

/** Owns the Hidden items machine; persisted so a hidden item stays hidden. */
export function HiddenItemsProvider({ children }: { children: ReactNode }) {
  const [hidden, dispatch] = useReducer(hiddenItemsReducer, null, load);

  useEffect(() => {
    try {
      localStorage.setItem(
        HIDDEN_ITEMS_STORAGE_KEY,
        serializeHiddenItems(hidden)
      );
    } catch {
      // Not persisted; hidden for this page load only.
    }
  }, [hidden]);

  const visible = useCallback(
    <T extends { id?: string | null }>(items: readonly T[] | undefined) =>
      visibleItems(items, hidden),
    [hidden]
  );

  const value = useMemo<HiddenItemsContextValue>(
    () => ({
      hidden,
      hide: (id) => dispatch({ type: "HIDE", id }),
      unhide: (id) => dispatch({ type: "UNHIDE", id }),
      unhideAll: () => dispatch({ type: "UNHIDE_ALL" }),
      visible,
    }),
    [hidden, visible]
  );
  return <HiddenItemsContext value={value}>{children}</HiddenItemsContext>;
}
