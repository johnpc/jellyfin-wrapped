import { describe, expect, it } from "vitest";
import type { NewLibraryItem, SimpleItemDto } from "@/lib/queries";
import { summarizeNewThisYear } from "./newThisYear";

const entry = (id: string, kind: "movie" | "show"): NewLibraryItem => ({
  kind,
  item: { id, name: id },
  addedAt: new Date(2026, 0, 1),
});
const all = (items: SimpleItemDto[]) => items;

describe("summarizeNewThisYear", () => {
  it("lists movies before shows, each in arrival order", () => {
    const added = [
      entry("s1", "show"),
      entry("m1", "movie"),
      entry("m2", "movie"),
    ];
    const summary = summarizeNewThisYear(added, all);
    expect(summary.items.map((i) => i.id)).toEqual(["m1", "m2", "s1"]);
    expect(summary.subtitle).toBe("2 movies and 1 show joined your library");
  });

  it("leaves hidden items out of the posters and the counts", () => {
    const added = [entry("m1", "movie"), entry("s1", "show")];
    const summary = summarizeNewThisYear(added, (items) =>
      items.filter((i) => i.id !== "m1")
    );
    expect(summary.items.map((i) => i.id)).toEqual(["s1"]);
    expect(summary.subtitle).toBe("0 movies and 1 show joined your library");
  });

  it("is empty when nothing was added", () => {
    expect(summarizeNewThisYear([], all).items).toEqual([]);
  });
});
