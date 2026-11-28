export const JELLYFIN_SERVER_URL_CACHE_KEY = "jellyfinServerUrl";
export const JELLYFIN_AUTH_TOKEN_CACHE_KEY = "jellyfinAuthToken";
export const JELLYFIN_USERNAME_CACHE_KEY = "jellyfinUsername";
export const JELLYFIN_PASSWORD_CACHE_KEY = "jellyfinPassword";
export const JELLYFIN_CURRENT_USER_CACHE_KEY = "jellyfinwrapped_current_user";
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
