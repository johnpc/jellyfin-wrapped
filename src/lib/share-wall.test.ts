import { describe, expect, it } from "vitest";
import { cropScale, wallLayout } from "./share-wall";

describe("wallLayout", () => {
  it("puts one or two posters in a single row of poster-sized tiles", () => {
    expect(wallLayout(1)).toEqual({ cols: 1, count: 1, maxTile: 180 });
    expect(wallLayout(2)).toEqual({ cols: 2, count: 2, maxTile: 180 });
  });

  it("uses three columns for a handful, up to nine", () => {
    expect(wallLayout(3)).toEqual({ cols: 3, count: 3 });
    expect(wallLayout(9)).toEqual({ cols: 3, count: 9 });
  });

  it("uses a dense four-column wall for a long list, up to sixteen", () => {
    expect(wallLayout(10)).toEqual({ cols: 4, count: 10 });
    expect(wallLayout(40)).toEqual({ cols: 4, count: 16 });
  });
});

describe("cropScale", () => {
  it("shrinks a wide layout to the image width", () => {
    expect(cropScale(360, 720)).toBe(0.5);
  });

  it("never enlarges", () => {
    expect(cropScale(440, 300)).toBe(1);
    expect(cropScale(440, 0)).toBe(1);
  });
});
