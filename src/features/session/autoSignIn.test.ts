import { describe, expect, it } from "vitest";
import { fetchAutoSignInToken, shouldTryAutoSignIn } from "./autoSignIn";

const respond =
  (status: number, body: unknown): typeof fetch =>
  () =>
    Promise.resolve(
      new Response(typeof body === "string" ? body : JSON.stringify(body), {
        status,
      })
    );

describe("fetchAutoSignInToken", () => {
  it("returns the token the backend hands out", async () => {
    expect(
      await fetchAutoSignInToken(respond(200, { token: "tok", userId: "u" }))
    ).toBe("tok");
  });

  it("asks with a POST to the backend's own path", async () => {
    let seen: [string, RequestInit | undefined] | undefined;
    await fetchAutoSignInToken((input, init) => {
      seen = [
        input instanceof Request ? input.url : input.toString(),
        init,
      ];
      return Promise.resolve(new Response("{}", { status: 404 }));
    });
    expect(seen?.[0]).toBe("/api/auto-sign-in");
    expect(seen?.[1]?.method).toBe("POST");
  });

  it("is null when nothing is configured, refused, or not JSON", async () => {
    expect(
      await fetchAutoSignInToken(() =>
        Promise.resolve(new Response(null, { status: 204 }))
      )
    ).toBeNull();
    expect(await fetchAutoSignInToken(respond(404, {}))).toBeNull();
    expect(await fetchAutoSignInToken(respond(403, {}))).toBeNull();
    expect(await fetchAutoSignInToken(respond(200, "<html>"))).toBeNull();
    expect(await fetchAutoSignInToken(respond(200, { token: "" }))).toBeNull();
    expect(
      await fetchAutoSignInToken(() => Promise.reject(new TypeError("offline")))
    ).toBeNull();
  });
});

describe("shouldTryAutoSignIn", () => {
  const fresh = {
    serverUrl: "http://jellyfin:8096",
    adminApiKey: undefined,
    signedOutReason: "none" as const,
  };

  it("tries on a fresh visit in server mode with a fixed server", () => {
    expect(shouldTryAutoSignIn(fresh)).toBe(true);
  });

  it("leaves the form alone after a sign-out or an expired session", () => {
    expect(
      shouldTryAutoSignIn({ ...fresh, signedOutReason: "signedOut" })
    ).toBe(false);
    expect(shouldTryAutoSignIn({ ...fresh, signedOutReason: "expired" })).toBe(
      false
    );
    expect(shouldTryAutoSignIn({ ...fresh, signedOutReason: null })).toBe(
      false
    );
  });

  it("never tries in direct mode or without a fixed server", () => {
    expect(shouldTryAutoSignIn({ ...fresh, adminApiKey: "key" })).toBe(false);
    expect(shouldTryAutoSignIn({ ...fresh, serverUrl: undefined })).toBe(false);
  });
});
