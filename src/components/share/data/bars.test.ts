import { describe, expect, it } from "vitest";
import { barPercent, progressPercent } from "./bars";

describe("barPercent", () => {
  it("is the share of the longest bar", () => {
    expect(barPercent(50, 200)).toBe(25);
    expect(barPercent(200, 200)).toBe(100);
  });
  it("never draws thinner than a sliver, even with no maximum", () => {
    expect(barPercent(1, 1000)).toBe(4);
    expect(barPercent(0, 0)).toBe(4);
  });
});

describe("progressPercent", () => {
  it("is the share done, between a sliver and full", () => {
    expect(progressPercent(3, 10)).toBe(30);
    expect(progressPercent(0, 10)).toBe(4);
    expect(progressPercent(12, 10)).toBe(100);
  });
  it("is empty when there is no total", () => {
    expect(progressPercent(3, 0)).toBe(0);
  });
});
