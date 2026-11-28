import { describe, expect, it } from "vitest";
import { STORY } from "@/state/story";
import { SHARE_CARDS } from "./registry";

// Pages that bring their own share image instead of a registered card.
const OWN_IMAGE = ["/TopTen", "/summary"];

describe("share cards", () => {
  it("give every story page a purpose-built image", () => {
    const missing = STORY.map((page) => page.path).filter(
      (path) => !OWN_IMAGE.includes(path) && !(path in SHARE_CARDS)
    );
    expect(missing).toEqual([]);
  });

  it("only register pages that are in the story", () => {
    const story = new Set(STORY.map((page) => page.path));
    expect(Object.keys(SHARE_CARDS).filter((p) => !story.has(p))).toEqual([]);
  });
});
