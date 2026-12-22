import { createContext } from "react";
import type { ViewAsState, ViewedUser } from "@/state/viewAs";

export type ViewAsContextValue = {
  state: ViewAsState;
  /** Look at this user's wrapped. The signed-in user's own account ends the look. */
  view: (user: ViewedUser) => void;
  /** Back to the signed-in user's own wrapped. */
  back: () => void;
};

export const ViewAsContext = createContext<ViewAsContextValue | null>(null);
