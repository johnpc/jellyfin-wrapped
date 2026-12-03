import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  PersonKind,
  type BaseItemPerson,
} from "@jellyfin/sdk/lib/generated-client";
import type { SimpleItemDto } from "./types";

const movies: SimpleItemDto[] = [];
const shows: { item: SimpleItemDto }[] = [];
vi.mock("./movies", () => ({ listMovies: () => Promise.resolve(movies) }));
vi.mock("./shows", () => ({ listShows: () => Promise.resolve(shows) }));

import { listFavoriteDirectors } from "./directors";

const title = (name: string, people: BaseItemPerson[]): SimpleItemDto => ({
  id: name,
  name,
  people,
});
const director = (Name: string): BaseItemPerson => ({
  Name,
  Type: PersonKind.Director,
});

describe("listFavoriteDirectors", () => {
  beforeEach(() => {
    movies.length = 0;
    shows.length = 0;
  });

  it("ranks directors by the titles they directed, most first", async () => {
    movies.push(
      title("A", [director("Vell")]),
      title("B", [director("Vell"), director("Cruz")]),
      title("C", [director("Vell"), director("Cruz")]),
      title("D", [director("Cruz"), director("Ames")])
    );
    const ranked = await listFavoriteDirectors();
    expect(ranked.map((d) => [d.name, d.count])).toEqual([
      ["Cruz", 3],
      ["Vell", 3],
    ]);
  });

  it("counts the movies and shows each was seen in", async () => {
    movies.push(title("Film", [director("Vell")]));
    shows.push({ item: title("Series", [director("Vell")]) });
    const [vell] = await listFavoriteDirectors();
    expect(vell.seenInMovies.map((m) => m.name)).toEqual(["Film"]);
    expect(vell.seenInShows.map((s) => s.name)).toEqual(["Series"]);
    expect(vell.count).toBe(2);
  });

  it("ignores everyone who is not credited as a director", async () => {
    movies.push(
      title("A", [{ Name: "Quill", Type: PersonKind.Actor }, director("Vell")]),
      title("B", [{ Name: "Quill", Type: PersonKind.Actor }, director("Vell")]),
      title("C", [{ Name: "Brandt", Type: PersonKind.Writer }])
    );
    expect((await listFavoriteDirectors()).map((d) => d.name)).toEqual([
      "Vell",
    ]);
  });

  it("counts a title once however many times a director is credited", async () => {
    movies.push(title("A", [director("Vell"), director("Vell")]));
    expect(await listFavoriteDirectors()).toEqual([]);
  });
});
