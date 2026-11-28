import { describe, expect, it } from "vitest";
import { topUsage } from "./usage";

describe("topUsage", () => {
  it("keeps the top four with their share of the whole", () => {
    const rows = [
      { name: "a", minutes: 10 },
      { name: "b", minutes: 40 },
      { name: "c", minutes: 20 },
      { name: "d", minutes: 15 },
      { name: "e", minutes: 15 },
    ];
    expect(topUsage(rows)).toEqual([
      { name: "b", minutes: 40, percent: 40 },
      { name: "c", minutes: 20, percent: 20 },
      { name: "d", minutes: 15, percent: 15 },
      { name: "e", minutes: 15, percent: 15 },
    ]);
  });
  it("copes with no rows and no minutes", () => {
    expect(topUsage([])).toEqual([]);
    expect(topUsage([{ name: "a", minutes: 0 }])).toEqual([
      { name: "a", minutes: 0, percent: 0 },
    ]);
  });
});
