import { describe, expect, it } from "vitest";
import { kindsFromViews } from "./libraries";

describe("kindsFromViews", () => {
  it("maps each library type to what it holds", () => {
    expect(
      kindsFromViews([
        "movies",
        "tvshows",
        "music",
        "musicvideos",
        "livetv",
        "books",
      ])
    ).toEqual(["movies", "shows", "music", "musicVideos", "liveTv", "books"]);
  });

  it("lists a kind once however many libraries hold it", () => {
    expect(kindsFromViews(["movies", "movies"])).toEqual(["movies"]);
  });

  it("ignores libraries the story has no page for", () => {
    expect(kindsFromViews(["movies", "photos", "playlists"])).toEqual([
      "movies",
    ]);
  });

  it("assumes everything for a library of mixed or unknown content", () => {
    for (const type of [null, undefined, "mixed"]) {
      expect(kindsFromViews(["music", type]).sort()).toEqual(
        ["liveTv", "movies", "music", "musicVideos", "shows", "books"].sort()
      );
    }
  });

  it("is empty when there are no libraries", () => {
    expect(kindsFromViews([])).toEqual([]);
  });
});
