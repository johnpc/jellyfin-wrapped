import { describe, expect, it } from "vitest";
import {
  restoreSession,
  sessionReducer,
  signedOut,
  signInFailureMessage,
  type SessionState,
} from "./session";

const creds = { serverUrl: "http://jf", token: "t1", username: "john" };

describe("session", () => {
  it("signs in through signingIn", () => {
    const signingIn = sessionReducer(signedOut, {
      type: "SIGN_IN_STARTED",
      serverUrl: "http://jf",
    });
    expect(signingIn).toEqual({ status: "signingIn", serverUrl: "http://jf" });
    expect(
      sessionReducer(signingIn, {
        type: "SIGN_IN_SUCCEEDED",
        credentials: creds,
      })
    ).toEqual({ status: "signedIn", ...creds });
  });

  it("records a failure and allows another attempt", () => {
    const failed = sessionReducer(
      { status: "signingIn", serverUrl: "http://jf" },
      { type: "SIGN_IN_FAILED", message: "nope" }
    );
    expect(failed).toEqual({ status: "failed", message: "nope" });
    expect(
      sessionReducer(failed, {
        type: "SIGN_IN_STARTED",
        serverUrl: "http://jf",
      })
    ).toMatchObject({ status: "signingIn" });
  });

  it("expires only a signed-in session", () => {
    const signedIn: SessionState = { status: "signedIn", ...creds };
    expect(sessionReducer(signedIn, { type: "EXPIRED" })).toEqual({
      status: "signedOut",
      reason: "expired",
    });
    expect(sessionReducer(signedOut, { type: "EXPIRED" })).toBe(signedOut);
    const failed: SessionState = { status: "failed", message: "x" };
    expect(sessionReducer(failed, { type: "EXPIRED" })).toBe(failed);
  });

  it("signs out from anywhere", () => {
    expect(
      sessionReducer({ status: "signedIn", ...creds }, { type: "SIGNED_OUT" })
    ).toEqual({ status: "signedOut", reason: "signedOut" });
  });

  it("restores a persisted token, never a password", () => {
    expect(restoreSession(creds)).toEqual({ status: "signedIn", ...creds });
    expect(restoreSession({ ...creds, issued: true })).toMatchObject({
      status: "signedIn",
      issued: true,
    });
    expect(restoreSession({ serverUrl: "http://jf" })).toBe(signedOut);
    expect(restoreSession({ token: "t" })).toBe(signedOut);
    expect(restoreSession(null)).toBe(signedOut);
  });

  it("explains sign-in failures", () => {
    expect(signInFailureMessage(401)).toBe("Incorrect username or password.");
    expect(signInFailureMessage(500)).toBe("The server rejected the sign-in.");
    expect(signInFailureMessage(undefined)).toBe(
      "Could not reach the server. Check the URL."
    );
  });
});
