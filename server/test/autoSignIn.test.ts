import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type http from "node:http";
import type { AddressInfo } from "node:net";
import { AutoSession, AutoSignInRefusedError } from "../src/autoSignIn.js";
import { JellyfinClient, UpstreamError } from "../src/jellyfin.js";
import {
  ADMIN_KEY,
  ALICE,
  startFakeJellyfin,
  type Call,
} from "./fake-jellyfin.js";

describe("auto sign-in (#12)", () => {
  const calls: Call[] = [];
  let fake: http.Server;
  let jellyfin: JellyfinClient;

  before(async () => {
    fake = await startFakeJellyfin(calls);
    const jellyfinUrl = `http://127.0.0.1:${(fake.address() as AddressInfo).port}`;
    jellyfin = new JellyfinClient({ jellyfinUrl, apiKey: ADMIN_KEY });
  });

  after(async () => {
    fake.closeAllConnections();
    await new Promise<void>((resolve) => fake.close(() => resolve()));
  });

  const signIns = (): number =>
    calls.filter((c) => c.path === "/Users/AuthenticateByName").length;

  it("signs in once with the password and shares that session", async () => {
    const session = new AutoSession(
      { kind: "password", username: "alice", password: "alice password " },
      jellyfin
    );
    const before = signIns();
    const [first, second] = await Promise.all([session.get(), session.get()]);
    const third = await session.get();
    assert.deepEqual(first, {
      token: "token-alice",
      userId: ALICE,
      username: "alice",
    });
    assert.deepEqual(second, first);
    assert.deepEqual(third, first);
    assert.equal(signIns() - before, 1);
  });

  it("never returns the password, only the token", async () => {
    const session = new AutoSession(
      { kind: "password", username: "alice", password: "alice password " },
      jellyfin
    );
    assert.ok(!JSON.stringify(await session.get()).includes("password"));
  });

  it("hands out a configured token after checking it", async () => {
    const session = new AutoSession(
      { kind: "token", token: "token-alice" },
      jellyfin
    );
    assert.equal((await session.get()).userId, ALICE);
  });

  it("refuses an administrator, by password or by token", async () => {
    await assert.rejects(
      new AutoSession(
        { kind: "password", username: "root", password: "root-password" },
        jellyfin
      ).get(),
      AutoSignInRefusedError
    );
    await assert.rejects(
      new AutoSession({ kind: "token", token: "token-root" }, jellyfin).get(),
      AutoSignInRefusedError
    );
  });

  it("fails as an upstream error when Jellyfin rejects the account", async () => {
    await assert.rejects(
      new AutoSession(
        { kind: "password", username: "alice", password: "wrong" },
        jellyfin
      ).get(),
      UpstreamError
    );
    await assert.rejects(
      new AutoSession({ kind: "token", token: "token-nobody" }, jellyfin).get(),
      UpstreamError
    );
  });

  it("signs in again when the shared session stops working", async () => {
    let valid = "t1";
    let issued = 0;
    const session = new AutoSession(
      { kind: "password", username: "u", password: "p" },
      {
        authenticateByName: () => Promise.resolve((valid = `t${++issued}`)),
        verifyToken: (token) =>
          Promise.resolve(
            token === valid
              ? { id: ALICE, name: "u", isAdmin: false, confirmedAdmin: false }
              : null
          ),
      }
    );
    assert.equal((await session.get()).token, "t1");
    valid = "revoked";
    assert.equal((await session.get()).token, "t2");
    assert.equal(issued, 2);
  });
});
