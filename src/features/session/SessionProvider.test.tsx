import { describe, expect, it, beforeEach, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { SessionProvider } from "./SessionProvider";
import { useSession } from "./useSession";
import { getActiveCredentials } from "@/lib/jellyfin-api";
import * as client from "./jellyfinClient";

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    <SessionProvider>{children}</SessionProvider>
  </QueryClientProvider>
);

describe("SessionProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("starts signed out and never keeps a legacy password", () => {
    localStorage.setItem("jellyfinPassword", "secret");
    const { result } = renderHook(() => useSession(), { wrapper });
    expect(result.current.session).toEqual({
      status: "signedOut",
      reason: "none",
    });
    expect(result.current.client).toBeNull();
    expect(localStorage.getItem("jellyfinPassword")).toBeNull();
  });

  it("restores a stored token and registers the client for the query layer", () => {
    localStorage.setItem("jellyfinServerUrl", "http://jf");
    localStorage.setItem("jellyfinAuthToken", "tok");
    localStorage.setItem("jellyfinUsername", "john");
    const { result } = renderHook(() => useSession(), { wrapper });
    expect(result.current.session).toMatchObject({
      status: "signedIn",
      token: "tok",
    });
    expect(result.current.client?.accessToken).toBe("tok");
    expect(getActiveCredentials()).toMatchObject({
      serverUrl: "http://jf",
      token: "tok",
    });
  });

  it("signs in with a password, keeps the token for this tab and never the password", async () => {
    vi.spyOn(client, "signInWithPassword").mockResolvedValue({
      serverUrl: "http://jf",
      token: "fresh",
      username: "john",
      userId: "u1",
    });
    const { result } = renderHook(() => useSession(), { wrapper });
    let ok = false;
    await act(async () => {
      ok = await result.current.signInWithPassword("http://jf", "john", "pw");
    });
    expect(ok).toBe(true);
    expect(result.current.session).toMatchObject({
      status: "signedIn",
      userId: "u1",
    });
    await waitFor(() =>
      expect(sessionStorage.getItem("jellyfinAuthToken")).toBe("fresh")
    );
    expect(localStorage.getItem("jellyfinAuthToken")).toBeNull();
    expect(localStorage.getItem("jellyfinPassword")).toBeNull();
    expect(Object.values(localStorage)).not.toContain("pw");
    expect(Object.values(sessionStorage)).not.toContain("pw");
  });

  it("reports a failed sign-in as a message and stays signed out", async () => {
    vi.spyOn(client, "signInWithPassword").mockRejectedValue(
      new client.SignInError(401)
    );
    const { result } = renderHook(() => useSession(), { wrapper });
    await act(async () => {
      await result.current.signInWithPassword("http://jf", "john", "bad");
    });
    expect(result.current.session).toEqual({
      status: "failed",
      message: "Incorrect username or password.",
    });
    expect(result.current.client).toBeNull();
    expect(localStorage.getItem("jellyfinAuthToken")).toBeNull();
  });

  it("signs out, clearing the token but keeping the server for the form", async () => {
    localStorage.setItem("jellyfinServerUrl", "http://jf");
    localStorage.setItem("jellyfinAuthToken", "tok");
    const { result } = renderHook(() => useSession(), { wrapper });
    act(() => result.current.signOut());
    expect(result.current.session).toEqual({
      status: "signedOut",
      reason: "signedOut",
    });
    await waitFor(() =>
      expect(localStorage.getItem("jellyfinAuthToken")).toBeNull()
    );
    expect(localStorage.getItem("jellyfinServerUrl")).toBe("http://jf");
    expect(getActiveCredentials()).toBeNull();
  });

  it("ends the session on the server when this app signed in with a password", async () => {
    vi.spyOn(client, "signInWithPassword").mockResolvedValue({
      serverUrl: "http://jf",
      token: "fresh",
      issued: true,
    });
    const end = vi.spyOn(client, "endSession").mockResolvedValue();
    const { result } = renderHook(() => useSession(), { wrapper });
    await act(async () => {
      await result.current.signInWithPassword("http://jf", "john", "pw");
    });
    act(() => result.current.signOut());
    expect(end).toHaveBeenCalledWith(
      expect.objectContaining({ serverUrl: "http://jf", token: "fresh" })
    );
  });

  it("remembers across a reload that this app started the session", () => {
    sessionStorage.setItem("jellyfinServerUrl", "http://jf");
    sessionStorage.setItem("jellyfinAuthToken", "fresh");
    sessionStorage.setItem("jellyfinwrapped_token_issued", "1");
    const end = vi.spyOn(client, "endSession").mockResolvedValue();
    const { result } = renderHook(() => useSession(), { wrapper });
    act(() => result.current.signOut());
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("leaves a pasted or older token working on the server", async () => {
    vi.spyOn(client, "signInWithToken").mockResolvedValue({
      serverUrl: "http://jf",
      token: "pasted",
    });
    const end = vi.spyOn(client, "endSession").mockResolvedValue();
    const { result } = renderHook(() => useSession(), { wrapper });
    await act(async () => {
      await result.current.signInWithToken("http://jf", "pasted");
    });
    act(() => result.current.signOut());
    localStorage.setItem("jellyfinServerUrl", "http://jf");
    localStorage.setItem("jellyfinAuthToken", "older");
    const older = renderHook(() => useSession(), { wrapper });
    act(() => older.result.current.signOut());
    expect(end).not.toHaveBeenCalled();
  });
});
