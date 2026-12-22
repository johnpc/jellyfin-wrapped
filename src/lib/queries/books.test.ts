import { describe, expect, it } from "vitest";
import { hoursListened, rankBooks } from "./books";

const part = (
  id: string,
  name: string,
  fields: {
    album?: string;
    albumId?: string;
    artist?: string;
    imageId?: string | null;
  }
) => ({ id, name, artist: "Rowan Vale", imageId: id, ...fields });

describe("books", () => {
  it("rolls the parts of a book into one, most listened first", () => {
    const books = rankBooks([
      {
        item: part("p1", "Chapter 1", {
          album: "Salt and Starlight",
          albumId: "b1",
        }),
        seconds: 600,
        playCount: 1,
      },
      {
        item: part("solo", "The Lantern Keeper", {
          album: "The Lantern Keeper",
        }),
        seconds: 3000,
        playCount: 2,
      },
      {
        item: part("p2", "Chapter 2", {
          album: "Salt and Starlight",
          albumId: "b1",
        }),
        seconds: 2700,
        playCount: 3,
      },
    ]);
    expect(
      books.map((b) => [
        b.item.name,
        b.item.id,
        b.seconds,
        b.playCount,
        b.parts,
      ])
    ).toEqual([
      ["Salt and Starlight", "b1", 3300, 4, 2],
      ["The Lantern Keeper", "solo", 3000, 2, 1],
    ]);
    expect(books[0].item.artist).toBe("Rowan Vale");
  });

  it("groups parts by title and author when there is no album id", () => {
    const books = rankBooks([
      {
        item: part("a", "Part 1", { album: "Circe" }),
        seconds: 10,
        playCount: 1,
      },
      {
        item: part("b", "Part 2", { album: "Circe" }),
        seconds: 10,
        playCount: 1,
      },
      {
        item: part("c", "Part 1", { album: "Circe", artist: "Someone Else" }),
        seconds: 10,
        playCount: 1,
      },
    ]);
    expect(books.map((b) => b.parts)).toEqual([2, 1]);
  });

  it("takes a part's art when the first had none", () => {
    const [book] = rankBooks([
      {
        item: part("a", "Part 1", {
          album: "Circe",
          albumId: "c",
          imageId: null,
        }),
        seconds: 1,
        playCount: 1,
      },
      {
        item: part("b", "Part 2", {
          album: "Circe",
          albumId: "c",
          imageId: "b",
        }),
        seconds: 1,
        playCount: 1,
      },
    ]);
    expect(book.item.imageId).toBe("b");
  });

  it("counts whole hours", () => {
    expect(hoursListened([])).toBe(0);
    expect(
      hoursListened([
        { item: {}, seconds: 5400, playCount: 1, parts: 1 },
        { item: {}, seconds: 1800, playCount: 1, parts: 1 },
      ])
    ).toBe(2);
  });
});
