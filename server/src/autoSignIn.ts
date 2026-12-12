import type { AutoSignIn } from "./config.js";
import type { JellyfinClient, JellyfinUser } from "./jellyfin.js";
import { UpstreamError } from "./jellyfin.js";
import { logEvent } from "./limits.js";

/** What a visitor receives: the session token of the configured account. */
export interface SharedSession {
  token: string;
  userId: string;
  username: string;
}

/** The configured account is an administrator; its token is never handed out. */
export class AutoSignInRefusedError extends Error {
  constructor() {
    super("Auto sign-in refuses an administrator account");
    this.name = "AutoSignInRefusedError";
  }
}

/**
 * Signs visitors in with the account from the environment (#12). One Jellyfin session is
 * shared by every visitor: it is made once, checked on each use (verified tokens are cached
 * by the client) and made again only when Jellyfin no longer accepts it. The password never
 * leaves this process; the token is what visitors get.
 */
export class AutoSession {
  private token: string | null = null;
  private pending: Promise<SharedSession> | null = null;

  constructor(
    private readonly account: AutoSignIn,
    private readonly jellyfin: Pick<
      JellyfinClient,
      "verifyToken" | "authenticateByName"
    >
  ) {}

  /** The shared session. Concurrent callers wait for the same sign-in. */
  get(): Promise<SharedSession> {
    this.pending ??= this.resolve().finally(() => {
      this.pending = null;
    });
    return this.pending;
  }

  private async resolve(): Promise<SharedSession> {
    if (this.token) {
      const user = await this.jellyfin.verifyToken(this.token);
      if (user) return this.share(this.token, user);
      this.token = null;
    }
    const token =
      this.account.kind === "token"
        ? this.account.token
        : await this.jellyfin.authenticateByName(
            this.account.username,
            this.account.password
          );
    const user = token ? await this.jellyfin.verifyToken(token) : null;
    if (!token || !user) {
      logEvent("auto_sign_in_failed");
      throw new UpstreamError("Jellyfin did not accept the configured account");
    }
    this.token = token;
    return this.share(token, user);
  }

  private share(token: string, user: JellyfinUser): SharedSession {
    if (user.isAdmin) {
      logEvent("auto_sign_in_refused_admin");
      throw new AutoSignInRefusedError();
    }
    return { token, userId: user.id, username: user.name };
  }
}
