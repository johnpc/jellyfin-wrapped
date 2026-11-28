export const JELLYFIN_SERVER_URL_CACHE_KEY = "jellyfinServerUrl";
export const JELLYFIN_AUTH_TOKEN_CACHE_KEY = "jellyfinAuthToken";
export const JELLYFIN_USERNAME_CACHE_KEY = "jellyfinUsername";
export const JELLYFIN_PASSWORD_CACHE_KEY = "jellyfinPassword";
export const JELLYFIN_CURRENT_USER_CACHE_KEY = "jellyfinwrapped_current_user";
export const JELLYFIN_HIDDEN_ITEMS = "jellyfinwrapped_hidden_items";
const localCache: Record<string, string> = {};
export const setCacheValue = (key: string, value: string) => {
  try {
    localCache[key] = value;
    localStorage.setItem(key, value);
    if (
      key === JELLYFIN_SERVER_URL_CACHE_KEY ||
      key === JELLYFIN_AUTH_TOKEN_CACHE_KEY ||
      key === JELLYFIN_USERNAME_CACHE_KEY ||
      key === JELLYFIN_PASSWORD_CACHE_KEY
    ) {
      localStorage.removeItem(JELLYFIN_CURRENT_USER_CACHE_KEY);
    }
  } catch (error) {
    console.warn(`Error setting cache value for key ${key}:`, error);
  }
};

export const removeCacheValue = (key: string) => {
  delete localCache[key];
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Error removing cache value for key ${key}:`, error);
  }
};

export const getCacheValue = (key: string): string | null => {
  // Check if the value is in the local cache
  if (localCache[key]) {
    return localCache[key];
  }

  const value = localStorage.getItem(key);
  if (value) {
    localCache[key] = value;
    return value;
  }

  return null;
};

// Prefix of cached items. Change it when the cached shape changes, and list the one it
// replaces below so that its entries are removed.
export const ITEM_CACHE_PREFIX = "item3_";
const OLD_ITEM_CACHE_PREFIXES = ["item_", "item2_"];
let purgedOldItems = false;

// Entries under an old prefix are never read again, so free their space. Once per page load.
export const purgeOldItemCache = () => {
  if (purgedOldItems) return;
  purgedOldItems = true;
  try {
    // Backwards, because removing a key shifts the ones after it.
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && OLD_ITEM_CACHE_PREFIXES.some((p) => key.startsWith(p)))
        localStorage.removeItem(key);
    }
  } catch (error) {
    console.warn("Error clearing old item cache:", error);
  }
};

export const getCachedHiddenIds = (): string[] => {
  return getCacheValue(JELLYFIN_HIDDEN_ITEMS)?.split(",") ?? [];
};

export const setCachedHiddenId = (id: string) => {
  const hiddenIds = getCachedHiddenIds();
  hiddenIds.push(id);
  setCacheValue(JELLYFIN_HIDDEN_ITEMS, hiddenIds.join(","));
};
