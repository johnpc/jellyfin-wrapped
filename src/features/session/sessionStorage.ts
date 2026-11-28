import type { SessionCredentials } from "@/state/session";

// The keys the app has always used, so an existing sign-in survives this version.
const KEYS = {
  serverUrl: "jellyfinServerUrl",
  token: "jellyfinAuthToken",
  username: "jellyfinUsername",
  userId: "jellyfinwrapped_current_user",
  // Older versions kept the password here. It is removed on sight and never written.
  legacyPassword: "jellyfinPassword",
} as const;

const read = (key: string): string | undefined => {
  try {
    return localStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
};

const write = (key: string, value: string | undefined): void => {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (private mode, quota): the session lives for this page load only.
  }
};

export function loadStoredCredentials(): Partial<SessionCredentials> {
  write(KEYS.legacyPassword, undefined);
  return {
    serverUrl: read(KEYS.serverUrl),
    token: read(KEYS.token),
    username: read(KEYS.username),
    userId: read(KEYS.userId),
  };
}

export function saveCredentials(credentials: SessionCredentials): void {
  write(KEYS.serverUrl, credentials.serverUrl);
  write(KEYS.token, credentials.token);
  write(KEYS.username, credentials.username);
  write(KEYS.userId, credentials.userId);
  write(KEYS.legacyPassword, undefined);
}

/** Forget the token and user; keep the server URL and username so the form is prefilled. */
export function clearCredentials(): void {
  write(KEYS.token, undefined);
  write(KEYS.userId, undefined);
  write(KEYS.legacyPassword, undefined);
}

export function rememberServerUrl(serverUrl: string): void {
  write(KEYS.serverUrl, serverUrl);
}

export function rememberUsername(username: string): void {
  write(KEYS.username, username);
}
