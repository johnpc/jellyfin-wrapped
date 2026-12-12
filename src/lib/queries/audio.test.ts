import { describe, expect, it } from "vitest";
import { rankAlbums, type AudioPlayDto } from "./audio";

const song = (
  id: string,
  playCount: number,
  album?: { id: string; name: string },
  extra: Partial<AudioPlayDto["item"]> = {}
): AudioPlayDto => ({
  item: {
    id,
    name: `Song ${id}`,
    artist: "Artist",
    albumId: album?.id,
    album: album?.name,
    imageId: album?.id ?? id,
    productionYear: 2020,
    ...extra,
  },
  playCount,
});

const tide = { id: "a1", name: "Low Tide Hymns" };
const neon = { id: "a2", name: "Neon Cartography" };

describe("rankAlbums", () => {
  it("adds up the plays of each album's songs, most played first", () => {
    const albums = rankAlbums([
      song("s1", 9, neon),
      song("s2", 5, tide),
      song("s3", 4, tide),
      song("s4", 2, tide),
      song("s5", 1, neon),
    ]);
    expect(albums.map((a) => [a.item.name, a.playCount, a.songCount])).toEqual([
      ["Low Tide Hymns", 11, 3],
      ["Neon Cartography", 10, 2],
    ]);
    expect(albums[0].item).toMatchObject({
      id: "a1",
      artist: "Artist",
      imageId: "a1",
      productionYear: 2020,
    });
  });

  it("keeps the album whose song ranks higher first on a tie", () => {
    const albums = rankAlbums([
      song("s1", 4, neon),
      song("s2", 2, tide),
      song("s3", 2, tide),
    ]);
    expect(albums.map((a) => a.item.name)).toEqual([
      "Neon Cartography",
      "Low Tide Hymns",
    ]);
  });

  it("leaves out songs with no album", () => {
    expect(rankAlbums([song("s1", 3)])).toEqual([]);
    expect(rankAlbums([])).toEqual([]);
  });

  it("shows the album's art when a song shows it, else the top song's fallback", () => {
    const [withArt] = rankAlbums([
      song("s1", 3, tide, { imageId: "s1" }),
      song("s2", 1, tide),
    ]);
    expect(withArt.item.imageId).toBe("a1");
    const [without] = rankAlbums([
      song("s1", 3, tide, { imageId: "artist1" }),
      song("s2", 1, tide, { imageId: "s2" }),
    ]);
    expect(without.item.imageId).toBe("artist1");
  });

  it("skips a missing release year and falls back to the song name", () => {
    const [album] = rankAlbums([
      song("s1", 3, tide, { productionYear: 0, album: null }),
      song("s2", 1, tide, { productionYear: 2017 }),
    ]);
    expect(album.item.productionYear).toBe(2017);
    expect(album.item.name).toBe("Song s1");
  });
});
