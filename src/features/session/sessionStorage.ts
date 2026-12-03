import type { SessionCredentials } from "@/state/session";

// The keys the app has always used, so an existing sign-in survives this version.
const KEYS = {
  serverUrl: "jellyfinServerUrl",
  token: "jellyfinAuthToken",
  username: "jellyfinUsername",
  userId: "jellyfinwrapped_current_user",
  issued: "jellyfinwrapped_token_issued",
  // Older versions kept the password here. It is removed on sight and never written.
  legacyPassword: "jellyfinPassword",
} as const;

// Whether to keep the sign-in on this device. Itself always kept on the device.
const REMEMBER_KEY = "jellyfinRemember";
const CREDENTIAL_KEYS = [
  KEYS.serverUrl,
  KEYS.token,
  KEYS.username,
  KEYS.userId,
  KEYS.issued,
];

const readFrom = (storage: Storage, key: string): string | undefined => {
  try {
    return storage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
};

/**
 * Remembered when the user said so. Before the setting existed every sign-in was kept on the
 * device, so one found there without an answer counts as remembered and stays signed in.
 */
export function isRemembered(): boolean {
  const answer = readFrom(localStorage, REMEMBER_KEY);
  if (answer) return answer === "1";
  return readFrom(localStorage, KEYS.token) !== undefined;
}

const kept = (): Storage => (isRemembered() ? localStorage : sessionStorage);
const other = (): Storage => (isRemembered() ? sessionStorage : localStorage);

const read = (key: string): string | undefined =>
  readFrom(kept(), key) ?? readFrom(localStorage, key);

const write = (key: string, value: string | undefined): void => {
  try {
    if (value === undefined) kept().removeItem(key);
    else kept().setItem(key, value);
    other().removeItem(key);
  } catch {
    // Storage unavailable (private mode, quota): the session lives for this page load only.
  }
};

/** Move what is stored for the sign-in to where the new answer keeps it. */
export function setRemembered(on: boolean): void {
  const from = kept();
  try {
    localStorage.setItem(REMEMBER_KEY, on ? "1" : "0");
    const to = kept();
    if (from === to) return;
    for (const key of CREDENTIAL_KEYS) {
      const value = readFrom(from, key);
      if (value !== undefined) to.setItem(key, value);
      from.removeItem(key);
    }
  } catch {
    // Storage unavailable: nothing to keep either way.
  }
}

export function loadStoredCredentials(): Partial<SessionCredentials> {
  write(KEYS.legacyPassword, undefined);
  return {
    serverUrl: read(KEYS.serverUrl),
    token: read(KEYS.token),
    username: read(KEYS.username),
    userId: read(KEYS.userId),
    issued: read(KEYS.issued) === "1" || undefined,
  };
}

export function saveCredentials(credentials: SessionCredentials): void {
  write(KEYS.serverUrl, credentials.serverUrl);
  write(KEYS.token, credentials.token);
  write(KEYS.username, credentials.username);
  write(KEYS.userId, credentials.userId);
  write(KEYS.issued, credentials.issued ? "1" : undefined);
  write(KEYS.legacyPassword, undefined);
}

/** Forget the token and user; keep the server URL and username so the form is prefilled. */
export function clearCredentials(): void {
  write(KEYS.token, undefined);
  write(KEYS.userId, undefined);
  write(KEYS.issued, undefined);
  write(KEYS.legacyPassword, undefined);
}

export function rememberServerUrl(serverUrl: string): void {
  write(KEYS.serverUrl, serverUrl);
}

export function rememberUsername(username: string): void {
  write(KEYS.username, username);
}
