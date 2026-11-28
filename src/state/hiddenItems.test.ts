import { describe, expect, it } from "vitest";
import {
  hiddenItemsReducer,
  noHiddenItems,
  parseHiddenItems,
  serializeHiddenItems,
  visibleItems,
} from "./hiddenItems";

describe("hidden items", () => {
  it("hides and unhides by id", () => {
    const one = hiddenItemsReducer(noHiddenItems, { type: "HIDE", id: "a" });
    expect([...one]).toEqual(["a"]);
    const two = hiddenItemsReducer(one, { type: "HIDE", id: "b" });
    expect([...two]).toEqual(["a", "b"]);
    expect([...hiddenItemsReducer(two, { type: "UNHIDE", id: "a" })]).toEqual([
      "b",
    ]);
    expect(hiddenItemsReducer(two, { type: "UNHIDE_ALL" })).toBe(noHiddenItems);
  });

  it("returns the same state for no-op events", () => {
    const one = hiddenItemsReducer(noHiddenItems, { type: "HIDE", id: "a" });
    expect(hiddenItemsReducer(one, { type: "HIDE", id: "a" })).toBe(one);
    expect(hiddenItemsReducer(one, { type: "HIDE", id: "" })).toBe(one);
    expect(hiddenItemsReducer(one, { type: "UNHIDE", id: "zzz" })).toBe(one);
    expect(hiddenItemsReducer(noHiddenItems, { type: "UNHIDE_ALL" })).toBe(
      noHiddenItems
    );
  });

  it("round-trips through the legacy comma format", () => {
    expect(parseHiddenItems(null)).toBe(noHiddenItems);
    expect(parseHiddenItems("")).toBe(noHiddenItems);
    expect([...parseHiddenItems("a,b,,c")]).toEqual(["a", "b", "c"]);
    const state = parseHiddenItems("x,y");
    expect(parseHiddenItems(serializeHiddenItems(state))).toEqual(state);
  });

  it("filters hidden items out of a list", () => {
    const hidden = parseHiddenItems("m2");
    const items = [{ id: "m1" }, { id: "m2" }, { id: undefined }, { id: "m3" }];
    expect(visibleItems(items, hidden).map((i) => i.id)).toEqual([
      "m1",
      undefined,
      "m3",
    ]);
    expect(visibleItems(undefined, hidden)).toEqual([]);
  });
});
