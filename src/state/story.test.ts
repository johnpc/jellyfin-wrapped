import { describe, expect, it } from "vitest";
import { STORY, STORY_EXIT, STORY_START, storyPosition } from "./story";

describe("story order", () => {
  it("starts at the Top 10", () => {
    expect(STORY_START).toBe("/TopTen");
    expect(storyPosition("/TopTen")).toMatchObject({
      kind: "inside",
      index: 0,
      previous: undefined,
      next: "/first-watched",
    });
  });

  it("links every page to its neighbours", () => {
    for (let i = 1; i < STORY.length - 1; i++) {
      expect(storyPosition(STORY[i].path)).toMatchObject({
        previous: STORY[i - 1].path,
        next: STORY[i + 1].path,
        isLast: false,
      });
    }
  });

  it("leaves the story from the last page", () => {
    const last = STORY[STORY.length - 1];
    expect(storyPosition(last.path)).toMatchObject({
      isLast: true,
      next: STORY_EXIT,
    });
  });

  it("ignores case, like the router", () => {
    expect(storyPosition("/topten")).toMatchObject({
      kind: "inside",
      index: 0,
    });
  });

  it("knows which routes are not part of the story", () => {
    for (const path of ["/", "/configure", "/loading", "/nope"]) {
      expect(storyPosition(path)).toEqual({ kind: "outside" });
    }
  });

  it("has unique paths and names", () => {
    expect(new Set(STORY.map((p) => p.path)).size).toBe(STORY.length);
    expect(new Set(STORY.map((p) => p.name)).size).toBe(STORY.length);
  });
});
