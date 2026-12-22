import { useContext } from "react";
import { ViewAsContext, type ViewAsContextValue } from "./ViewAsContext";

export function useViewAs(): ViewAsContextValue {
  const value = useContext(ViewAsContext);
  if (!value) throw new Error("useViewAs must be used inside ViewAsProvider");
  return value;
}
