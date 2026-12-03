import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDeviceId } from "./deviceId";
import { createClient } from "./jellyfinClient";
import { clearCredentials } from "./sessionStorage";

describe("getDeviceId", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("is made once and then kept", () => {
    const id = getDeviceId();
    expect(id).toMatch(/^[0-9a-f]{32}$/);
    expect(getDeviceId()).toBe(id);
  });

  it("differs between browsers", () => {
    const first = getDeviceId();
    localStorage.clear(); // a browser that has never run the app
    expect(getDeviceId()).not.toBe(first);
  });

  it("survives signing out", () => {
    const id = getDeviceId();
    clearCredentials();
    expect(getDeviceId()).toBe(id);
  });

  it("does not need randomUUID, which plain HTTP pages lack", () => {
    const real = globalThis.crypto;
    vi.stubGlobal("crypto", {
      getRandomValues: real.getRandomValues.bind(real),
    });
    expect(getDeviceId()).toMatch(/^[0-9a-f]{32}$/);
  });

  it("holds for the page load when storage is unavailable", () => {
    const denied = () => {
      throw new Error("denied");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(denied);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(denied);
    expect(getDeviceId()).toBe(getDeviceId());
  });

  it("is what the Jellyfin client identifies itself with", () => {
    // The client is configured once, when the module loads.
    const api = createClient(
      { serverUrl: "http://jf", token: "t" },
      () => undefined
    );
    expect(api.deviceInfo.id).not.toBe("Jellyfin-Wrapped");
    expect(api.deviceInfo.id).toMatch(/^[0-9a-f]{32}$/);
  });
});
