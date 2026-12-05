import { describe, expect, it } from "vitest";
import { initialWarmup, warmupReducer, type WarmupState } from "./warmup";

describe("warmup", () => {
  const settling: WarmupState = { kind: "settling", timeframe: "last-month" };
  const watching: WarmupState = { kind: "watching", timeframe: "last-month" };
  const warming: WarmupState = { kind: "warming", timeframe: "last-month" };
  const changed = (fetching: number) =>
    ({ type: "TIMEFRAME_CHANGED", timeframe: "2025", fetching }) as const;

  it("starts warm: the loading page fetched the first window", () => {
    expect(initialWarmup("year")).toEqual({
      kind: "warming",
      timeframe: "year",
    });
  });

  it("settles when the timeframe changes and nothing is in flight", () => {
    for (const state of [settling, watching, warming]) {
      expect(warmupReducer(state, changed(0))).toEqual({
        kind: "settling",
        timeframe: "2025",
      });
    }
  });

  it("watches straight away when requests are already in flight", () => {
    expect(warmupReducer(warming, changed(3))).toEqual({
      kind: "watching",
      timeframe: "2025",
    });
  });

  it("ignores the same timeframe again", () => {
    expect(
      warmupReducer(warming, {
        type: "TIMEFRAME_CHANGED",
        timeframe: "last-month",
        fetching: 0,
      })
    ).toBe(warming);
  });

  it("watches once the page on screen asks", () => {
    expect(warmupReducer(settling, { type: "FETCHING", count: 1 })).toEqual(
      watching
    );
    expect(warmupReducer(settling, { type: "FETCHING", count: 0 })).toBe(
      settling
    );
  });

  it("warms once nothing is in flight, while watching", () => {
    expect(warmupReducer(watching, { type: "FETCHING", count: 2 })).toBe(
      watching
    );
    expect(warmupReducer(watching, { type: "FETCHING", count: 0 })).toEqual(
      warming
    );
  });

  it("stays warm whatever is in flight", () => {
    expect(warmupReducer(warming, { type: "FETCHING", count: 5 })).toBe(
      warming
    );
    expect(warmupReducer(warming, { type: "FETCHING", count: 0 })).toBe(
      warming
    );
  });
});
