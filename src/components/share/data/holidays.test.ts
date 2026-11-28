import { describe, expect, it } from "vitest";
import { holidayPosterWidth, type HolidaySection } from "./holidays";

const section = (n: number): HolidaySection => ({
  label: `h${n}`,
  items: Array.from({ length: n }, (_, i) => ({ id: `${i}` })),
});

describe("holidayPosterWidth", () => {
  it("gives one poster on one holiday the largest size", () => {
    expect(holidayPosterWidth([section(1)])).toBe(110);
  });
  it("fits five across the card", () => {
    expect(holidayPosterWidth([section(9)])).toBe(56);
  });
  it("shrinks posters to fit the height of four holidays", () => {
    expect(holidayPosterWidth([1, 1, 1, 1].map(section))).toBe(50);
  });
});
