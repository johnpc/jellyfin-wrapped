import { createContext } from "react";
import type { Api } from "@jellyfin/sdk";
import type { SessionState } from "@/state/session";

export type SessionContextValue = {
  session: SessionState;
  /** The SDK client while signed in, otherwise null. */
  client: Api | null;
  signInWithPassword: (
    serverUrl: string,
    username: string,
    password: string
  ) => Promise<boolean>;
  signInWithToken: (serverUrl: string, token: string) => Promise<boolean>;
  signOut: () => void;
};

export const SessionContext = createContext<SessionContextValue | null>(null);
