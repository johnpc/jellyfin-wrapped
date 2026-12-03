import { describe, expect, it } from "vitest";
import {
  PersonKind,
  type BaseItemPerson,
} from "@jellyfin/sdk/lib/generated-client";
import type { SimpleItemDto } from "./types";

import { rankDirectors } from "./directors";

const title = (name: string, people: BaseItemPerson[]): SimpleItemDto => ({
  id: name,
  name,
  people,
});
const director = (Name: string): BaseItemPerson => ({
  Name,
  Type: PersonKind.Director,
});

describe("rankDirectors", () => {
  it("ranks directors by the titles they directed, most first", () => {
    const movies = [
      title("A", [director("Vell")]),
      title("B", [director("Vell"), director("Cruz")]),
      title("C", [director("Vell"), director("Cruz")]),
      title("D", [director("Cruz"), director("Ames")]),
    ];
    const ranked = rankDirectors(movies, []);
    expect(ranked.map((d) => [d.name, d.count])).toEqual([
      ["Cruz", 3],
      ["Vell", 3],
    ]);
  });

  it("counts the movies and shows each was seen in", () => {
    const [vell] = rankDirectors(
      [title("Film", [director("Vell")])],
      [title("Series", [director("Vell")])]
    );
    expect(vell.seenInMovies.map((m) => m.name)).toEqual(["Film"]);
    expect(vell.seenInShows.map((s) => s.name)).toEqual(["Series"]);
    expect(vell.count).toBe(2);
  });

  it("ignores everyone who is not credited as a director", () => {
    const movies = [
      title("A", [{ Name: "Quill", Type: PersonKind.Actor }, director("Vell")]),
      title("B", [{ Name: "Quill", Type: PersonKind.Actor }, director("Vell")]),
      title("C", [{ Name: "Brandt", Type: PersonKind.Writer }]),
    ];
    expect(rankDirectors(movies, []).map((d) => d.name)).toEqual(["Vell"]);
  });

  it("counts a title once however many times a director is credited", () => {
    const movies = [title("A", [director("Vell"), director("Vell")])];
    expect(rankDirectors(movies, [])).toEqual([]);
  });
});
