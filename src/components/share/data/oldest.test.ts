import { describe, expect, it } from "vitest";
import { oldest } from "./oldest";

type Item = { id: string; date?: string | null };
const dateOf = (i: Item) => i.date;

describe("oldest", () => {
  it("picks the earliest release", () => {
    const items: Item[] = [
      { id: "b", date: "1999-01-01" },
      { id: "a", date: "1950-06-01" },
      { id: "c", date: "2020-01-01" },
    ];
    expect(oldest(items, dateOf)?.id).toBe("a");
  });
  it("puts undated items last", () => {
    const items: Item[] = [
      { id: "x", date: null },
      { id: "y", date: "2001-01-01" },
    ];
    expect(oldest(items, dateOf)?.id).toBe("y");
  });
  it("is undefined for no items and leaves the input alone", () => {
    expect(oldest([], dateOf)).toBeUndefined();
    const items: Item[] = [
      { id: "b", date: "2000" },
      { id: "a", date: "1990" },
    ];
    oldest(items, dateOf);
    expect(items[0].id).toBe("b");
  });
});
