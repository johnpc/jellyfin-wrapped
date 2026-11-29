import { describe, expect, it } from "vitest";
import { isWholeMonth } from "./months";

const september = new Date(2026, 8, 1);
const day = (month: number, date: number, hour = 12) =>
  new Date(2026, month - 1, date, hour);

describe("isWholeMonth", () => {
  it("accepts a month well inside the timeframe", () => {
    expect(isWholeMonth(september, day(1, 15), day(11, 15))).toBe(true);
  });

  it("rejects a month the timeframe starts part way through", () => {
    expect(isWholeMonth(september, day(9, 2), day(11, 15))).toBe(false);
  });

  it("rejects a month the timeframe ends part way through", () => {
    expect(isWholeMonth(september, day(1, 15), day(9, 29))).toBe(false);
  });

  it("counts the first and last day, whatever the time", () => {
    expect(isWholeMonth(september, day(9, 1, 23), day(9, 30, 0))).toBe(true);
  });
});
