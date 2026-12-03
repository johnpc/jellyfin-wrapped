import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { restoreSession, sessionReducer } from "@/state/session";
import { setActiveSession } from "@/lib/jellyfin-api";
import { SessionContext, type SessionContextValue } from "./SessionContext";
import {
  createClient,
  endSession,
  SignInError,
  signInWithPassword as requestPasswordSignIn,
  signInWithToken as requestTokenSignIn,
} from "./jellyfinClient";
import {
  clearCredentials,
  loadStoredCredentials,
  rememberServerUrl,
  rememberUsername,
  saveCredentials,
} from "./sessionStorage";

/** Owns the Session machine; the only place a Jellyfin client is created. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, dispatch] = useReducer(sessionReducer, null, () =>
    restoreSession(loadStoredCredentials())
  );

  const serverUrl = session.status === "signedIn" ? session.serverUrl : null;
  const token = session.status === "signedIn" ? session.token : null;
  const client = useMemo(
    () =>
      serverUrl && token
        ? createClient({ serverUrl, token }, () =>
            dispatch({ type: "EXPIRED" })
          )
        : null,
    [serverUrl, token]
  );

  // The query layer must see the client before any child effect fires a query,
  // and children's effects run before this provider's, so register during render.
  if (client && session.status === "signedIn") {
    setActiveSession({
      client,
      credentials: session,
      onExpired: () => dispatch({ type: "EXPIRED" }),
    });
  } else if (!client) {
    setActiveSession(null);
  }

  useEffect(() => {
    if (session.status === "signedIn") {
      saveCredentials(session);
    } else if (session.status === "signedOut") {
      clearCredentials();
      // Another user may sign in next; nothing cached may leak across.
      queryClient.clear();
    }
  }, [session, queryClient]);

  const signIn = useCallback(
    async (
      serverUrl: string,
      attempt: () => Promise<Parameters<typeof saveCredentials>[0]>
    ) => {
      rememberServerUrl(serverUrl);
      dispatch({ type: "SIGN_IN_STARTED", serverUrl });
      try {
        const credentials = await attempt();
        dispatch({ type: "SIGN_IN_SUCCEEDED", credentials });
        return true;
      } catch (error) {
        const message =
          error instanceof SignInError ? error.message : "Could not sign in.";
        dispatch({ type: "SIGN_IN_FAILED", message });
        return false;
      }
    },
    []
  );

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      client,
      signInWithPassword: (serverUrl, username, password) => {
        rememberUsername(username);
        return signIn(serverUrl, () =>
          requestPasswordSignIn(serverUrl, username, password)
        );
      },
      signInWithToken: (serverUrl, token) =>
        signIn(serverUrl, () => requestTokenSignIn(serverUrl, token)),
      signOut: () => {
        // End the session on the server only if this app started it (see `issued`).
        if (session.status === "signedIn" && session.issued)
          void endSession(session);
        dispatch({ type: "SIGNED_OUT" });
      },
    }),
    [session, client, signIn]
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
