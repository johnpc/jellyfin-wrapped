import { createContext } from "react";
import type { HiddenItems } from "@/state/hiddenItems";

export type HiddenItemsContextValue = {
  hidden: HiddenItems;
  hide: (id: string) => void;
  unhide: (id: string) => void;
  unhideAll: () => void;
  /** Items whose id is not hidden. */
  visible: <T extends { id?: string | null }>(
    items: readonly T[] | undefined
  ) => T[];
};

export const HiddenItemsContext = createContext<HiddenItemsContextValue | null>(
  null
);
