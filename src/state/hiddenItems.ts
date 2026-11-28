// @stateMachine('Hidden items')
// Items the user hid from their review. One set, persisted as a comma list under
// the key the app has always used, so existing users keep what they hid.

export const HIDDEN_ITEMS_STORAGE_KEY = "jellyfinwrapped_hidden_items";

export type HiddenItems = ReadonlySet<string>;

export type HiddenItemsEvent =
  | { type: "HIDE"; id: string }
  | { type: "UNHIDE"; id: string }
  | { type: "UNHIDE_ALL" };

export const noHiddenItems: HiddenItems = new Set();

export function hiddenItemsReducer(
  state: HiddenItems,
  event: HiddenItemsEvent
): HiddenItems {
  switch (event.type) {
    case "HIDE": {
      if (!event.id || state.has(event.id)) return state;
      return new Set([...state, event.id]);
    }
    case "UNHIDE": {
      if (!state.has(event.id)) return state;
      const next = new Set(state);
      next.delete(event.id);
      return next;
    }
    case "UNHIDE_ALL":
      return state.size === 0 ? state : noHiddenItems;
  }
}

export function parseHiddenItems(stored: string | null): HiddenItems {
  if (!stored) return noHiddenItems;
  return new Set(stored.split(",").filter((id) => id.length > 0));
}

export function serializeHiddenItems(state: HiddenItems): string {
  return [...state].join(",");
}

/** Items whose id is not hidden. Items without an id are never hidden. */
export function visibleItems<T extends { id?: string | null }>(
  items: readonly T[] | undefined,
  hidden: HiddenItems
): T[] {
  return (items ?? []).filter((item) => !item.id || !hidden.has(item.id));
}
