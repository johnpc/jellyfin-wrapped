import { isRemembered } from "./sessionStorage";

const STORAGE_KEY = "jellyfinwrapped_device_id";
// Used when the id cannot be stored, so that it at least holds for this page load.
let unsaved: string | undefined;

// Not crypto.randomUUID: that needs HTTPS, and many servers are reached over plain HTTP.
const randomId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");

/**
 * The Jellyfin device id for this sign-in. A new sign-in revokes the token the same device
 * held before, so the id is kept where the sign-in is: on the device when it is remembered,
 * otherwise in this tab. Signing in on one tab then never signs another tab out.
 */
export function getDeviceId(): string {
  try {
    const storage = isRemembered() ? localStorage : sessionStorage;
    let id = storage.getItem(STORAGE_KEY);
    if (!id) {
      id = randomId();
      storage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return (unsaved ??= randomId());
  }
}
