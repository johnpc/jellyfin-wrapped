import { Api, Jellyfin } from "@jellyfin/sdk";
import type { SessionCredentials } from "@/state/session";
import { signInFailureMessage } from "@/state/session";
import { getDeviceId } from "./deviceId";

// Made for each use: the device id depends on whether the sign-in is remembered.
const jellyfin = (): Jellyfin =>
  new Jellyfin({
    clientInfo: { name: "Jellyfin-Wrapped", version: "1.0.0" },
    deviceInfo: { name: "Jellyfin-Wrapped", id: getDeviceId() },
  });

/** Thrown when the server no longer accepts the session token. */
export class SessionExpiredError extends Error {
  constructor() {
    super("Your session expired. Sign in again.");
    this.name = "SessionExpiredError";
  }
}

/** An SDK client for a signed-in session. A 401 reports the session as expired. */
export function createClient(
  credentials: Pick<SessionCredentials, "serverUrl" | "token">,
  onExpired: () => void
): Api {
  const api = jellyfin().createApi(credentials.serverUrl, credentials.token);
  api.axiosInstance.interceptors.response.use(undefined, (error: unknown) => {
    if (httpStatus(error) === 401) {
      onExpired();
      return Promise.reject(new SessionExpiredError());
    }
    return Promise.reject(
      error instanceof Error ? error : new Error(String(error))
    );
  });
  return api;
}

export class SignInError extends Error {
  constructor(public readonly httpStatus: number | undefined) {
    super(signInFailureMessage(httpStatus));
    this.name = "SignInError";
  }
}

export async function signInWithPassword(
  serverUrl: string,
  username: string,
  password: string
): Promise<SessionCredentials> {
  const api = jellyfin().createApi(serverUrl);
  try {
    const response = await api.authenticateUserByName(username, password);
    const token = response.data.AccessToken ?? api.accessToken;
    if (!token) throw new SignInError(undefined);
    return {
      serverUrl,
      token,
      username,
      userId: response.data.User?.Id ?? undefined,
      issued: true,
    };
  } catch (error) {
    if (error instanceof SignInError) throw error;
    throw new SignInError(httpStatus(error));
  }
}

/** A token pasted by the user. The server tells us who it belongs to. */
export async function signInWithToken(
  serverUrl: string,
  token: string
): Promise<SessionCredentials> {
  const api = jellyfin().createApi(serverUrl, token);
  try {
    const { getUserApi } = await import("@jellyfin/sdk/lib/utils/api");
    const me = await getUserApi(api).getCurrentUser();
    return {
      serverUrl,
      token,
      username: me.data.Name ?? undefined,
      userId: me.data.Id ?? undefined,
    };
  } catch (error) {
    throw new SignInError(httpStatus(error));
  }
}

function httpStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const response = (error as { response?: { status?: unknown } }).response;
  return typeof response?.status === "number" ? response.status : undefined;
}

/**
 * Ends the session on the server, so its token stops working anywhere it was kept. Best
 * effort: offline, or with a server that already ended it, there is nothing more to do.
 */
export async function endSession(
  credentials: Pick<SessionCredentials, "serverUrl" | "token">
): Promise<void> {
  const { getSessionApi } = await import("@jellyfin/sdk/lib/utils/api");
  const api = jellyfin().createApi(credentials.serverUrl, credentials.token);
  await getSessionApi(api)
    .reportSessionEnded()
    .catch(() => undefined);
}
