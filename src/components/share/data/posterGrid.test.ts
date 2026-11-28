import { describe, expect, it } from "vitest";
import { posterGridLayout } from "./posterGrid";

describe("posterGridLayout", () => {
  it("centres up to three big posters in one row", () => {
    expect(posterGridLayout(1, 12)).toEqual({
      cols: 1,
      width: 120,
      shown: 1,
      centred: true,
    });
    expect(posterGridLayout(3, 12)).toMatchObject({ cols: 3, width: 98 });
  });
  it("uses three columns for four to six", () => {
    expect(posterGridLayout(5, 12)).toEqual({
      cols: 3,
      width: 98,
      shown: 5,
      centred: false,
    });
  });
  it("uses a dense four-column grid capped at `cap` for long lists", () => {
    expect(posterGridLayout(40, 12)).toEqual({
      cols: 4,
      width: 72,
      shown: 12,
      centred: false,
    });
    expect(posterGridLayout(40, 8).shown).toBe(8);
    expect(posterGridLayout(7, 12).shown).toBe(7);
  });
  it("still has one column with no items", () => {
    expect(posterGridLayout(0, 12)).toMatchObject({ cols: 1, shown: 0 });
  });
});
