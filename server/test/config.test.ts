import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loadConfig } from "../src/config.js";

const base = { JELLYFIN_SERVER_URL: "http://jellyfin:8096/" };

describe("admin key configuration", () => {
  it("reads the key from the environment", () => {
    const config = loadConfig({ ...base, JELLYFIN_API_KEY: "abc123" });
    assert.equal(config.apiKey, "abc123");
    assert.equal(config.jellyfinUrl, "http://jellyfin:8096");
  });

  it("reads the key from a file and trims the line ending", () => {
    const config = loadConfig(
      { ...base, JELLYFIN_API_KEY_FILE: "/run/key" },
      (path) => {
        assert.equal(path, "/run/key");
        return "abc123\n";
      }
    );
    assert.equal(config.apiKey, "abc123");
  });

  it("refuses both a key and a key file", () => {
    assert.throws(
      () =>
        loadConfig(
          { ...base, JELLYFIN_API_KEY: "a", JELLYFIN_API_KEY_FILE: "/run/key" },
          () => "b"
        ),
      /not both/
    );
  });

  it("fails clearly when the file cannot be read, without printing its contents", () => {
    assert.throws(
      () =>
        loadConfig({ ...base, JELLYFIN_API_KEY_FILE: "/run/key" }, () => {
          throw new Error("EACCES: secret-looking detail");
        }),
      (error: Error) =>
        /Cannot read JELLYFIN_API_KEY_FILE \(\/run\/key\)/.test(
          error.message
        ) && !error.message.includes("secret-looking")
    );
  });

  it("fails when the file is empty or nothing is set", () => {
    assert.throws(
      () =>
        loadConfig({ ...base, JELLYFIN_API_KEY_FILE: "/run/key" }, () => "\n"),
      /must be set/
    );
    assert.throws(() => loadConfig({ ...base }), /must be set/);
  });
});

describe("auto sign-in configuration (#12)", () => {
  const withKey = { ...base, JELLYFIN_API_KEY: "abc123" };

  it("is off unless an account is set", () => {
    assert.equal(loadConfig(withKey).autoSignIn, undefined);
  });

  it("reads a username and password, keeping spaces in the password", () => {
    const config = loadConfig({
      ...withKey,
      JELLYFIN_USERNAME: "wrapped",
      JELLYFIN_PASSWORD: " pass word ",
    });
    assert.deepEqual(config.autoSignIn, {
      kind: "password",
      username: "wrapped",
      password: " pass word ",
    });
  });

  it("reads the password from a file, dropping only its line ending", () => {
    const config = loadConfig(
      {
        ...withKey,
        JELLYFIN_USERNAME: "wrapped",
        JELLYFIN_PASSWORD_FILE: "/run/pw",
      },
      () => " secret \n"
    );
    assert.deepEqual(config.autoSignIn, {
      kind: "password",
      username: "wrapped",
      password: " secret ",
    });
  });

  it("reads a token, from the environment or a file", () => {
    assert.deepEqual(
      loadConfig({ ...withKey, JELLYFIN_AUTH_TOKEN: "tok_123" }).autoSignIn,
      { kind: "token", token: "tok_123" }
    );
    assert.deepEqual(
      loadConfig(
        { ...withKey, JELLYFIN_AUTH_TOKEN_FILE: "/run/token" },
        (path) => (path === "/run/token" ? "tok_123\n" : "abc123")
      ).autoSignIn,
      { kind: "token", token: "tok_123" }
    );
  });

  it("refuses half an account, two accounts, or a token that is not plain", () => {
    assert.throws(
      () => loadConfig({ ...withKey, JELLYFIN_USERNAME: "wrapped" }),
      /must be set together/
    );
    assert.throws(
      () => loadConfig({ ...withKey, JELLYFIN_PASSWORD: "x" }),
      /must be set together/
    );
    assert.throws(
      () =>
        loadConfig({
          ...withKey,
          JELLYFIN_AUTH_TOKEN: "tok",
          JELLYFIN_USERNAME: "wrapped",
          JELLYFIN_PASSWORD: "x",
        }),
      /not both/
    );
    assert.throws(
      () => loadConfig({ ...withKey, JELLYFIN_AUTH_TOKEN: 'tok"; x' }),
      /not allowed/
    );
  });
});
