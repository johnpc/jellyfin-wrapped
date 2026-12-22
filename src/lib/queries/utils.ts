import { addDays, format, isSameDay, isValid, parseISO } from "date-fns";
import { getCurrentTimeframe } from "../timeframe";
import {
  getActiveCredentials,
  getAdminJellyfinApi,
  getAuthenticatedJellyfinApi,
  getEnvVar,
  getViewedUserId,
  rememberActiveUserId,
  reportSessionExpired,
} from "../jellyfin-api";

// Jellyfin reports a missing year as 0 (or null); treat both as "unknown".
export const toReleaseYear = (year?: number | null): number | undefined =>
  year && year > 0 ? year : undefined;

export const getStartDate = (): Date => {
  return getCurrentTimeframe().startDate;
};

export const getEndDate = (): Date => {
  return getCurrentTimeframe().endDate;
};

export const formatDateForSql = (date: Date): string => {
  return format(date, "yyyy-MM-dd");
};

// Upper bound for a `DateCreated <= ...` filter. The plugin stores timestamps as
// "yyyy-MM-dd HH:mm:ss.fffffff", which compare as strings, so a bare date would
// exclude every play on the end date itself (and all of Dec 31 for a calendar year).
// Timeframes that end "now" also reach through tomorrow: the plugin stamps rows in
// the server's clock (often UTC), which can already be a day ahead of the browser.
// Nothing can be played in the future, so the extra day never adds wrong rows.
export const formatEndDateForSql = (date: Date): string => {
  const end = isSameDay(date, new Date()) ? addDays(date, 1) : date;
  return format(end, "yyyy-MM-dd") + " 23:59:59.9999999";
};

/** The user every query is about: the one being looked at, else the signed-in one. */
export const getCurrentUserId = async (): Promise<string> => {
  const viewed = getViewedUserId();
  if (viewed) return viewed;
  const known = getActiveCredentials()?.userId;
  if (known) return known;
  const { getUserApi } = await import("@jellyfin/sdk/lib/utils/api");
  const authenticatedApi = await getAuthenticatedJellyfinApi();
  const user = await getUserApi(authenticatedApi).getCurrentUser();
  const userId = user.data.Id ?? "";
  rememberActiveUserId(userId);
  return userId;
};

// Direct mode: the admin API key is in the browser and the plugin is called as-is.
const fetchWithAdminKey = (queryString: string): Promise<Response> => {
  const adminApi = getAdminJellyfinApi();
  return fetch(
    `${adminApi.basePath}/user_usage_stats/submit_custom_query?stamp=${Date.now()}`,
    {
      method: "POST",
      headers: {
        // Jellyfin 12 only accepts the Authorization header; older servers also
        // accept it, so send it alongside the legacy header.
        Authorization: `MediaBrowser Client="Jellyfin Wrapped", Device="Web", DeviceId="jellyfin-wrapped", Version="1.0.0", Token="${getEnvVar("JELLYFIN_API_KEY")}"`,
        "X-Emby-Token": `${getEnvVar("JELLYFIN_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        CustomQueryString: queryString,
        ReplaceUserId: true,
      }),
    }
  );
};

// Server mode: no admin key in the browser. The backend checks the user's own
// Jellyfin token and only runs the query against that user's playback data (or, for an
// administrator, the data of the user they are looking at).
const fetchThroughServer = async (queryString: string): Promise<Response> => {
  const api = await getAuthenticatedJellyfinApi();
  // Named only when looking at another user; the backend allows that to administrators.
  const userId = getViewedUserId();
  const res = await fetch("/api/playback-report", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${api.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(
      userId ? { query: queryString, userId } : { query: queryString }
    ),
  });
  if (res.status === 401) {
    throw reportSessionExpired();
  }
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(
      `Playback report request failed (${res.status}): ${detail.substring(0, 200)}`
    );
  }
  return res;
};

export const playbackReportingSqlRequest = async (
  queryString: string
): Promise<{
  colums: string[];
  results: string[][];
}> => {
  const res = getEnvVar("JELLYFIN_API_KEY")
    ? await fetchWithAdminKey(queryString)
    : await fetchThroughServer(queryString);

  const text = await res.text();

  if (!text) {
    throw new Error("Empty response from Jellyfin server");
  }

  try {
    return JSON.parse(text) as {
      colums: string[];
      results: string[][];
    };
  } catch (e) {
    console.error("Failed to parse JSON:", e);
    console.error("Response was:", text);
    throw new Error(`Invalid JSON response: ${text.substring(0, 200)}`);
  }
};

/** The day of the user's first recorded play, or null when there are none. */
export const getEarliestPlayDate = async (): Promise<Date | null> => {
  const userId = await getCurrentUserId();
  const data = await playbackReportingSqlRequest(
    `SELECT MIN(DateCreated) AS Earliest FROM PlaybackActivity WHERE UserId = '${userId}'`
  );
  // Stamps read "yyyy-MM-dd HH:mm:ss.fffffff"; the day is all that is needed.
  const day = parseISO(String(data.results[0]?.[0] ?? "").slice(0, 10));
  return isValid(day) ? day : null;
};
