import { describe, expect, it } from "vitest";
import { combineQueries, pageView } from "./pageView";

describe("page view", () => {
  it("is loading while the query is pending", () => {
    expect(
      pageView({ status: "pending", data: undefined, error: null })
    ).toEqual({
      kind: "loading",
    });
  });

  it("carries the error", () => {
    const error = new Error("boom");
    expect(pageView({ status: "error", data: undefined, error })).toEqual({
      kind: "error",
      error,
    });
    expect(
      pageView({ status: "error", data: undefined, error: null })
    ).toMatchObject({ kind: "error", error: expect.any(Error) as Error });
  });

  it("treats an empty list or a missing value as empty", () => {
    expect(pageView({ status: "success", data: [], error: null })).toEqual({
      kind: "empty",
    });
    expect(pageView({ status: "success", data: null, error: null })).toEqual({
      kind: "empty",
    });
    expect(
      pageView({ status: "success", data: undefined, error: null })
    ).toEqual({
      kind: "empty",
    });
  });

  it("is ready with the data otherwise", () => {
    expect(pageView({ status: "success", data: [1], error: null })).toEqual({
      kind: "ready",
      data: [1],
    });
    expect(
      pageView({ status: "success", data: { total: 0 }, error: null })
    ).toEqual({
      kind: "ready",
      data: { total: 0 },
    });
  });

  it("accepts a custom emptiness rule", () => {
    const query = {
      status: "success" as const,
      data: { total: 0 },
      error: null,
    };
    expect(pageView(query, (d) => d.total === 0)).toEqual({ kind: "empty" });
  });
});

describe("combineQueries", () => {
  const ok = <T>(data: T) => ({
    status: "success" as const,
    data,
    error: null,
  });
  const pending = { status: "pending" as const, data: undefined, error: null };

  it("is pending while any query is pending", () => {
    expect(combineQueries([ok(1), pending])).toMatchObject({
      status: "pending",
    });
  });

  it("fails with the first error even if others are pending", () => {
    const error = new Error("x");
    expect(
      combineQueries([pending, { status: "error", data: undefined, error }])
    ).toEqual({ status: "error", data: undefined, error });
  });

  it("succeeds with the data tuple", () => {
    expect(combineQueries<[number, string]>([ok(1), ok("a")])).toEqual({
      status: "success",
      data: [1, "a"],
      error: null,
    });
  });
});
