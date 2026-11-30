const STORAGE_KEY = "jellyfinwrapped_device_id";
// Used when the id cannot be stored, so that it at least holds for this page load.
let unsaved: string | undefined;

// Not crypto.randomUUID: that needs HTTPS, and many servers are reached over plain HTTP.
const randomId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");

/**
 * This browser's Jellyfin device id. A new sign-in revokes the token the same device
 * held before, so browsers sharing an id would keep signing each other out.
 */
export function getDeviceId(): string {
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = randomId();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return (unsaved ??= randomId());
  }
}
