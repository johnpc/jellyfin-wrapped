import { Api, Jellyfin } from "@jellyfin/sdk";
import type { SessionCredentials } from "@/state/session";
import { SessionExpiredError } from "@/features/session/jellyfinClient";

// The query layer runs outside React, so the SessionProvider registers the
// signed-in client here. Nothing else creates authenticated clients.
type ActiveSession = {
  client: Api;
  credentials: SessionCredentials;
  onExpired: () => void;
};
let active: ActiveSession | null = null;

export function setActiveSession(next: ActiveSession | null): void {
  active = next;
}

/** The signed-in client. Throws when there is no session (the caller's query fails fast). */
export const getAuthenticatedJellyfinApi = (): Promise<Api> => {
  if (!active) return Promise.reject(new SessionExpiredError());
  return Promise.resolve(active.client);
};

export const getActiveCredentials = (): SessionCredentials | null =>
  active?.credentials ?? null;

// An administrator looking at another user's wrapped (#114). The ViewAsProvider sets it.
let viewedUserId: string | undefined;
export const setViewedUserId = (userId: string | undefined): void => {
  viewedUserId = userId;
};
/** The user whose data queries read instead of the signed-in user's, if any. */
export const getViewedUserId = (): string | undefined => viewedUserId;

/** Remember the user id the server told us, for later synchronous reads. */
export const rememberActiveUserId = (userId: string): void => {
  if (active) active.credentials = { ...active.credentials, userId };
};

/** Called when a request outside the SDK (the backend proxy) sees a 401. */
export const reportSessionExpired = (): SessionExpiredError => {
  active?.onExpired();
  return new SessionExpiredError();
};

// Get environment variables
export const getEnvVar = (name: string): string | undefined => {
  // Check if we're in a browser environment with window.ENV (production/Docker)
  if (typeof window !== "undefined" && "ENV" in window) {
    const env = (window as { ENV?: Record<string, string> }).ENV;
    return env?.[name];
  }
  // Fallback to import.meta.env for Vite (development)
  return import.meta.env[`VITE_${name}`] as string | undefined;
};

const getAdminApiKey = (): string => {
  const adminApiKey = getEnvVar("JELLYFIN_API_KEY");
  if (!adminApiKey) {
    throw new Error("JELLYFIN_API_KEY environment variable is required");
  }
  return adminApiKey;
};

// Direct mode only: the admin key from the environment, no session involved.
export const getAdminJellyfinApi = (): Api => {
  const serverUrl =
    getEnvVar("JELLYFIN_SERVER_URL") ?? active?.credentials.serverUrl;
  if (!serverUrl) {
    throw new Error("JELLYFIN_SERVER_URL environment variable is required");
  }
  const jellyfin = new Jellyfin({
    clientInfo: { name: "Jellyfin-Wrapped", version: "1.0.0" },
    deviceInfo: { name: "Jellyfin-Wrapped", id: "Jellyfin-Wrapped" },
  });
  return jellyfin.createApi(serverUrl, getAdminApiKey());
};
