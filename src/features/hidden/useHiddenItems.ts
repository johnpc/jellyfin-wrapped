import { useContext } from "react";
import {
  HiddenItemsContext,
  type HiddenItemsContextValue,
} from "./HiddenItemsContext";

export function useHiddenItems(): HiddenItemsContextValue {
  const value = useContext(HiddenItemsContext);
  if (!value)
    throw new Error("useHiddenItems must be used inside HiddenItemsProvider");
  return value;
}
