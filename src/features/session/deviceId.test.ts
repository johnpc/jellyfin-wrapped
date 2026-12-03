import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDeviceId } from "./deviceId";
import { createClient } from "./jellyfinClient";
import { clearCredentials, setRemembered } from "./sessionStorage";

describe("getDeviceId", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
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
    sessionStorage.clear();
    expect(getDeviceId()).not.toBe(first);
  });

  it("is kept in this tab while the sign-in is not remembered", () => {
    const id = getDeviceId();
    expect(sessionStorage.getItem("jellyfinwrapped_device_id")).toBe(id);
    expect(localStorage.getItem("jellyfinwrapped_device_id")).toBeNull();
    sessionStorage.clear(); // another tab
    expect(getDeviceId()).not.toBe(id);
  });

  it("is kept on the device when the sign-in is remembered", () => {
    setRemembered(true);
    const id = getDeviceId();
    expect(localStorage.getItem("jellyfinwrapped_device_id")).toBe(id);
    sessionStorage.clear(); // another tab
    expect(getDeviceId()).toBe(id);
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
    const api = createClient(
      { serverUrl: "http://jf", token: "t" },
      () => undefined
    );
    expect(api.deviceInfo.id).not.toBe("Jellyfin-Wrapped");
    expect(api.deviceInfo.id).toBe(getDeviceId());
  });

  it("follows Remember me when the client is made", () => {
    const perTab = getDeviceId();
    setRemembered(true);
    const api = createClient(
      { serverUrl: "http://jf", token: "t" },
      () => undefined
    );
    expect(api.deviceInfo.id).not.toBe(perTab);
    expect(api.deviceInfo.id).toBe(
      localStorage.getItem("jellyfinwrapped_device_id")
    );
  });
});
