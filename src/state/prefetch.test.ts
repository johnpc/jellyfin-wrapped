import { describe, expect, it } from "vitest";
import { prefetchProgress } from "./prefetch";

describe("prefetch progress", () => {
  it("reports the first pending step and the share done", () => {
    expect(
      prefetchProgress([
        { message: "a", status: "success" },
        { message: "b", status: "pending" },
        { message: "c", status: "pending" },
        { message: "d", status: "error" },
      ])
    ).toEqual({
      phase: "loading",
      done: 2,
      total: 4,
      percent: 50,
      message: "b",
    });
  });

  it("finishes when nothing is pending, counting failures", () => {
    expect(
      prefetchProgress([
        { message: "a", status: "success" },
        { message: "b", status: "error" },
      ])
    ).toEqual({ phase: "finished", total: 2, failed: 1 });
  });

  it("finishes immediately with no steps", () => {
    expect(prefetchProgress([])).toEqual({
      phase: "finished",
      total: 0,
      failed: 0,
    });
  });
});
