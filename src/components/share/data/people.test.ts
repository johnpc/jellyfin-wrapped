import { describe, expect, it } from "vitest";
import { peopleGrid, type Person } from "./people";

const people = (n: number): Person[] =>
  Array.from({ length: n }, (_, i) => ({ name: `P${i}`, count: n - i }));

describe("peopleGrid", () => {
  it("is null with nobody", () => {
    expect(peopleGrid([])).toBeNull();
  });
  it("shows a narrow grid for a few people", () => {
    expect(peopleGrid(people(2))).toMatchObject({ cols: 2, more: 0 });
  });
  it("shows nine and counts the rest of the top 20 as more", () => {
    const grid = peopleGrid(people(30));
    expect(grid?.shown).toHaveLength(9);
    expect(grid?.cols).toBe(3);
    expect(grid?.more).toBe(11);
  });
});
