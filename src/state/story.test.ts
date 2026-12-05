import { describe, expect, it } from "vitest";
import {
  STORY,
  STORY_EXIT,
  STORY_START,
  pageName,
  storyPosition,
  storyStart,
  visibleStory,
} from "./story";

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

  describe("by library", () => {
    const paths = (kinds?: Parameters<typeof visibleStory>[0]) =>
      visibleStory(kinds).map((page) => page.path);

    it("offers every page until the libraries are known", () => {
      expect(visibleStory(undefined)).toEqual([...STORY]);
    });

    it("keeps the pages that need none of them", () => {
      for (const path of ["/minutes-per-day", "/device-stats", "/summary"]) {
        expect(paths([])).toContain(path);
      }
    });

    it("drops a page that needs a library the user cannot see", () => {
      const shown = paths(["movies"]);
      expect(shown).toContain("/movies");
      expect(shown).not.toContain("/shows");
      expect(shown).not.toContain("/audio");
      expect(shown).not.toContain("/tv");
      expect(shown).not.toContain("/music-videos");
    });

    it("keeps a page that any one of its libraries unlocks", () => {
      expect(paths(["shows"])).toContain("/first-watched");
      expect(paths(["movies"])).toContain("/first-watched");
      expect(paths(["music"])).not.toContain("/first-watched");
    });

    it("skips hidden pages when moving through the story", () => {
      expect(storyPosition("/movies", ["movies", "music"])).toMatchObject({
        previous: "/first-watched",
        next: "/audio",
      });
      expect(storyPosition("/audio", ["movies", "music"])).toMatchObject({
        previous: "/movies",
        next: "/actors",
      });
    });

    it("still places a hidden page that is opened directly", () => {
      expect(storyPosition("/shows", ["movies"])).toMatchObject({
        kind: "inside",
        previous: "/movies",
        next: "/actors",
      });
    });

    it("has no previous page at the first visible page", () => {
      expect(storyPosition("/audio", ["music"])).toMatchObject({
        previous: undefined,
      });
    });

    it("always ends at the summary", () => {
      expect(storyPosition("/summary", [])).toMatchObject({
        isLast: true,
        previous: "/punch-card",
      });
    });

    it("starts at the first page the user can see", () => {
      expect(storyStart(undefined)).toBe("/TopTen");
      expect(storyStart(["movies"])).toBe("/TopTen");
      expect(storyStart(["music"])).toBe("/audio");
      expect(storyStart([])).toBe("/minutes-per-day");
    });
  });
});

describe("page names", () => {
  it("names a story page, whatever the case of its path", () => {
    expect(pageName("/movies")).toBe("Movies");
    expect(pageName("/toptEN")).toBe("Top 10");
  });
  it("names the pages outside the story", () => {
    expect(pageName("/")).toBe("Welcome");
    expect(pageName("/configure")).toBe("Connect to Jellyfin");
    expect(pageName("/loading")).toBe("Loading your stats");
  });
  it("falls back to the app's name for a route it does not know", () => {
    expect(pageName("/nowhere")).toBe("Jellyfin Wrapped");
  });
});
