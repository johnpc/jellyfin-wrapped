import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type http from "node:http";
import type { AddressInfo } from "node:net";
import { createApp, type App } from "../src/app.js";
import type { AutoSignIn, Config } from "../src/config.js";
import { JellyfinClient } from "../src/jellyfin.js";
import { ADMIN_KEY, ALICE, startFakeJellyfin } from "./fake-jellyfin.js";

describe("POST /api/auto-sign-in (#12)", () => {
  let fake: http.Server;
  const apps: App[] = [];

  before(async () => {
    fake = await startFakeJellyfin([]);
  });

  after(async () => {
    await Promise.all(apps.map((app) => app.close()));
    fake.closeAllConnections();
    await new Promise<void>((resolve) => fake.close(() => resolve()));
  });

  async function start(autoSignIn?: AutoSignIn): Promise<string> {
    const config: Config = {
      jellyfinUrl: `http://127.0.0.1:${(fake.address() as AddressInfo).port}`,
      apiKey: ADMIN_KEY,
      port: 0,
      cacheTtlMs: 60000,
      maxCachedUsers: 5,
      queryTimeoutMs: 500,
      maxResultRows: 100,
      maxResultBytes: 1024 * 1024,
      queryMemoryLimitMb: 128,
      rateLimitPerMinute: 2,
      maxInflightPerUser: 4,
      maxQueuedPerUser: 64,
      maxConcurrentLoads: 3,
      authFailLimitPerMinute: 1000,
      trustProxyHops: 0,
      autoSignIn,
    };
    const app = createApp({ config, jellyfin: new JellyfinClient(config) });
    apps.push(app);
    await new Promise<void>((resolve) =>
      app.server.listen(0, "127.0.0.1", resolve)
    );
    return `http://127.0.0.1:${(app.server.address() as AddressInfo).port}`;
  }

  const post = (base: string): Promise<Response> =>
    fetch(`${base}/api/auto-sign-in`, { method: "POST" });

  it("has nothing to hand out when no account is configured", async () => {
    const res = await post(await start());
    assert.equal(res.status, 204);
    assert.equal(await res.text(), "");
  });

  it("returns the account's token, never its password, and limits the rate", async () => {
    const base = await start({
      kind: "password",
      username: "alice",
      password: "alice password ",
    });
    const res = await post(base);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const text = await res.text();
    assert.deepEqual(JSON.parse(text), {
      token: "token-alice",
      userId: ALICE,
      username: "alice",
    });
    assert.ok(!text.includes("password"));
    assert.equal((await post(base)).status, 200);
    assert.equal((await post(base)).status, 429);
  });

  it("answers 403 for an administrator account", async () => {
    const base = await start({ kind: "token", token: "token-root" });
    const res = await post(base);
    assert.equal(res.status, 403);
    assert.ok(!(await res.text()).includes("token-root"));
  });

  it("accepts only POST", async () => {
    const base = await start({ kind: "token", token: "token-alice" });
    const res = await fetch(`${base}/api/auto-sign-in`);
    assert.equal(res.status, 405);
  });
});
