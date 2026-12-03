// @stateMachine('Session')
// Whether the app is signed in to a Jellyfin server, and with what.
//
//   signedOut ──SIGN_IN_STARTED──▶ signingIn ──SIGN_IN_SUCCEEDED──▶ signedIn
//                                      └───────SIGN_IN_FAILED────▶ failed
//   failed ──SIGN_IN_STARTED──▶ signingIn
//   signedIn ──EXPIRED──▶ signedOut(reason: expired)     (a 401 from the server)
//   any ──SIGNED_OUT──▶ signedOut
//
// The password is never part of the state; only the token the server issued.

export type SessionCredentials = {
  serverUrl: string;
  token: string;
  username?: string;
  /** Jellyfin's id for the signed-in user. Filled in by the sign-in response. */
  userId?: string;
  /**
   * True when this app's own password sign-in created the token, so signing out may end it
   * on the server. A pasted token belongs to another app and is left alone.
   */
  issued?: boolean;
};

export type SignedOutReason = "none" | "expired" | "signedOut";

export type SessionState =
  | { status: "signedOut"; reason: SignedOutReason }
  | { status: "signingIn"; serverUrl: string }
  | ({ status: "signedIn" } & SessionCredentials)
  | { status: "failed"; message: string };

export type SessionEvent =
  | { type: "SIGN_IN_STARTED"; serverUrl: string }
  | { type: "SIGN_IN_SUCCEEDED"; credentials: SessionCredentials }
  | { type: "SIGN_IN_FAILED"; message: string }
  | { type: "EXPIRED" }
  | { type: "SIGNED_OUT" };

export const signedOut: SessionState = { status: "signedOut", reason: "none" };

export function sessionReducer(
  state: SessionState,
  event: SessionEvent
): SessionState {
  switch (event.type) {
    case "SIGN_IN_STARTED":
      return { status: "signingIn", serverUrl: event.serverUrl };
    case "SIGN_IN_SUCCEEDED":
      return { status: "signedIn", ...event.credentials };
    case "SIGN_IN_FAILED":
      return { status: "failed", message: event.message };
    case "EXPIRED":
      return state.status === "signedIn"
        ? { status: "signedOut", reason: "expired" }
        : state;
    case "SIGNED_OUT":
      return { status: "signedOut", reason: "signedOut" };
  }
}

/** The state a page load starts in, given what was persisted. */
export function restoreSession(
  stored: Partial<SessionCredentials> | null
): SessionState {
  if (stored?.serverUrl && stored.token) {
    return {
      status: "signedIn",
      serverUrl: stored.serverUrl,
      token: stored.token,
      username: stored.username,
      userId: stored.userId,
      issued: stored.issued,
    };
  }
  return signedOut;
}

/** Turns a sign-in failure into the sentence the form shows. */
export function signInFailureMessage(httpStatus: number | undefined): string {
  if (httpStatus === 401) return "Incorrect username or password.";
  if (httpStatus) return "The server rejected the sign-in.";
  return "Could not reach the server. Check the URL.";
}
