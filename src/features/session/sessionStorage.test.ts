import { beforeEach, describe, expect, it } from "vitest";
import {
  clearCredentials,
  isRemembered,
  loadStoredCredentials,
  saveCredentials,
  setRemembered,
} from "./sessionStorage";

const credentials = {
  serverUrl: "http://jf",
  token: "tok",
  username: "john",
  userId: "u1",
};

describe("sign-in storage", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("is not remembered by default", () => {
    expect(isRemembered()).toBe(false);
  });

  it("keeps a sign-in for this tab only until Remember me is on", () => {
    saveCredentials(credentials);
    expect(sessionStorage.getItem("jellyfinAuthToken")).toBe("tok");
    expect(localStorage.getItem("jellyfinAuthToken")).toBeNull();
    expect(loadStoredCredentials()).toEqual(credentials);
  });

  it("keeps it on the device when Remember me is on", () => {
    setRemembered(true);
    saveCredentials(credentials);
    expect(localStorage.getItem("jellyfinAuthToken")).toBe("tok");
    expect(sessionStorage.getItem("jellyfinAuthToken")).toBeNull();
    expect(isRemembered()).toBe(true);
  });

  it("moves this tab's sign-in to the device when turned on, and back when turned off", () => {
    saveCredentials(credentials);
    setRemembered(true);
    expect(localStorage.getItem("jellyfinAuthToken")).toBe("tok");
    expect(sessionStorage.getItem("jellyfinAuthToken")).toBeNull();
    setRemembered(false);
    expect(sessionStorage.getItem("jellyfinAuthToken")).toBe("tok");
    expect(localStorage.getItem("jellyfinAuthToken")).toBeNull();
    expect(isRemembered()).toBe(false);
  });

  it("keeps a sign-in made before this setting existed", () => {
    localStorage.setItem("jellyfinServerUrl", "http://jf");
    localStorage.setItem("jellyfinAuthToken", "tok");
    expect(isRemembered()).toBe(true);
    expect(loadStoredCredentials()).toMatchObject({ token: "tok" });
    saveCredentials(credentials);
    expect(localStorage.getItem("jellyfinAuthToken")).toBe("tok");
  });

  it("lets someone with an older sign-in turn Remember me off", () => {
    localStorage.setItem("jellyfinAuthToken", "tok");
    setRemembered(false);
    expect(isRemembered()).toBe(false);
    expect(localStorage.getItem("jellyfinAuthToken")).toBeNull();
    expect(sessionStorage.getItem("jellyfinAuthToken")).toBe("tok");
  });

  it("forgets the token wherever it is, keeping the server for the form", () => {
    setRemembered(true);
    saveCredentials(credentials);
    clearCredentials();
    expect(loadStoredCredentials()).toEqual({
      serverUrl: "http://jf",
      token: undefined,
      username: "john",
      userId: undefined,
    });
    expect(isRemembered()).toBe(true);
  });

  it("keeps whether this app issued the token, and forgets it on sign-out", () => {
    saveCredentials({ ...credentials, issued: true });
    expect(loadStoredCredentials().issued).toBe(true);
    clearCredentials();
    expect(loadStoredCredentials().issued).toBeUndefined();
    saveCredentials(credentials);
    expect(loadStoredCredentials().issued).toBeUndefined();
  });
});
