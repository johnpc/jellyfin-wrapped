import { useEffect } from "react";
import { getEnvVar } from "@/lib/jellyfin-api";
import { useSession } from "./useSession";
import { fetchAutoSignInToken, shouldTryAutoSignIn } from "./autoSignIn";

// Once per page load, so React's double effects in development ask only once.
let tried = false;
const claimAttempt = (): boolean => {
  if (tried) return false;
  tried = true;
  return true;
};

/**
 * Signs a fresh visitor in with the account the backend was given (#12), through the same
 * token sign-in as a pasted token, so signing out never ends the shared session. `onSignedIn`
 * runs when it worked; otherwise the form stays as it is.
 */
export function useAutoSignIn(onSignedIn: () => void): void {
  const { session, signInWithToken } = useSession();
  const serverUrl = getEnvVar("JELLYFIN_SERVER_URL");
  const eligible = shouldTryAutoSignIn({
    serverUrl,
    adminApiKey: getEnvVar("JELLYFIN_API_KEY"),
    signedOutReason: session.status === "signedOut" ? session.reason : null,
  });

  useEffect(() => {
    if (!eligible || !serverUrl || !claimAttempt()) return;
    void fetchAutoSignInToken().then(async (token) => {
      if (!token) return;
      if (await signInWithToken(serverUrl.replace(/\/+$/, ""), token))
        onSignedIn();
    });
  }, [eligible, serverUrl, signInWithToken, onSignedIn]);
}
