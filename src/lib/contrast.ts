import { useSyncExternalStore } from "react";
import { CARD_GRADIENT } from "./share-constants";

// "High contrast" is a per-viewer setting: darker pages and solid share images. It is kept in
// localStorage; with nothing stored it follows the system's "more contrast" setting. Storage can
// be unavailable, so every access falls back to that default.
const KEY = "jellyfin-wrapped-high-contrast";
const CHANGED = "wrapped-contrast";

/** The stored choice if it is one we wrote, otherwise what the system asks for. */
export const initialHighContrast = (
  stored: string | null,
  systemWantsMore: boolean
): boolean =>
  stored === "1" ? true : stored === "0" ? false : systemWantsMore;

const systemWantsMore = (): boolean => {
  try {
    return window.matchMedia("(prefers-contrast: more)").matches;
  } catch {
    return false;
  }
};

const read = (): boolean => {
  try {
    return initialHighContrast(localStorage.getItem(KEY), systemWantsMore());
  } catch {
    return systemWantsMore();
  }
};

let current = read();

const apply = (): void => {
  document.documentElement.dataset.contrast = current ? "high" : "normal";
};
apply();

export const setHighContrast = (on: boolean): void => {
  current = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // Not kept; the choice still applies until the page is reloaded.
  }
  apply();
  window.dispatchEvent(new Event(CHANGED));
};

const subscribe = (notify: () => void): (() => void) => {
  window.addEventListener(CHANGED, notify);
  return () => window.removeEventListener(CHANGED, notify);
};

export const useHighContrast = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );

/** A page colour, darkened in high contrast until white text on it is at least 7:1. */
export const tint = (color: string, high: boolean): string =>
  high ? `color-mix(in srgb, ${color} 45%, black)` : color;

/** The purple gradient behind the Top 10 and Summary cards, and a darker one for high contrast. */
export const cardGradient = (high: boolean): string =>
  high
    ? "linear-gradient(160deg, #14006B 0%, #34007A 55%, #5A0070 100%)"
    : CARD_GRADIENT;
