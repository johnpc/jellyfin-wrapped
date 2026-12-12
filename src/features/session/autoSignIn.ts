/**
 * The session token of the account the backend signs visitors in with, when its operator
 * set one (JELLYFIN_USERNAME / JELLYFIN_PASSWORD or JELLYFIN_AUTH_TOKEN on the backend,
 * #12). Null when there is none, the backend is not there, or it refuses: the sign-in form
 * is shown as usual. The password never reaches the browser, only the token.
 */
export async function fetchAutoSignInToken(
  fetchImpl: typeof fetch = fetch
): Promise<string | null> {
  try {
    const response = await fetchImpl("/api/auto-sign-in", {
      method: "POST",
      headers: { accept: "application/json" },
      credentials: "same-origin",
    });
    // 204: the backend has no account to sign in with.
    if (!response.ok || response.status === 204) return null;
    const body = (await response.json()) as { token?: unknown } | null;
    return typeof body?.token === "string" && body.token !== ""
      ? body.token
      : null;
  } catch {
    // Offline, no backend, or a page that is not JSON (a static host's fallback page).
    return null;
  }
}

/**
 * Whether to ask the backend at all: only in server mode (no admin key in the page), with
 * a fixed Jellyfin address, and on a fresh visit. After the user signed out, or their
 * session expired, they chose the form, so it stays.
 */
export function shouldTryAutoSignIn(options: {
  serverUrl: string | undefined;
  adminApiKey: string | undefined;
  signedOutReason: "none" | "expired" | "signedOut" | null;
}): boolean {
  return (
    !!options.serverUrl &&
    !options.adminApiKey &&
    options.signedOutReason === "none"
  );
}
