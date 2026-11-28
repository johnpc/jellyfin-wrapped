import { describe, expect, it } from "vitest";
import { totalHours } from "./totalHours";

describe("totalHours", () => {
  it("is zero with no days", () => {
    expect(totalHours([])).toBe(0);
  });
  it("sums the minutes and rounds to the nearest hour", () => {
    expect(totalHours([{ minutes: 50 }, { minutes: 40 }])).toBe(2);
    expect(totalHours([{ minutes: 29 }])).toBe(0);
  });
});
