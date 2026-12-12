import {
  getCurrentUserId,
  getStartDate,
  getEndDate,
  formatDateForSql,
  formatEndDateForSql,
  playbackReportingSqlRequest,
} from "./utils";
import { getItemDtosByIds } from "./items";
import { SimpleItemDto } from "./types";

export type AudioPlayDto = {
  item: SimpleItemDto;
  // Plays recorded by the Playback Reporting plugin in the selected timeframe.
  playCount: number;
};

// Songs played in the timeframe, most played first. One entry per song: the
// plugin logs a row per play, so the count is the number of rows for the item.
export const listAudio = async (): Promise<AudioPlayDto[]> => {
  const userId = await getCurrentUserId();
  const startDate = getStartDate();
  const endDate = getEndDate();

  const queryString = `
  SELECT ItemId, COUNT(*) AS PlayCount
  FROM PlaybackActivity
  WHERE UserId = '${userId}'
  AND ItemType = 'Audio'
  AND DateCreated > '${formatDateForSql(startDate)}'
  AND DateCreated <= '${formatEndDateForSql(endDate)}'
  GROUP BY ItemId
  ORDER BY PlayCount DESC, MAX(rowid) DESC
  `;
  const data = await playbackReportingSqlRequest(queryString);

  const itemIdIndex = data.colums.findIndex((i: string) => i == "ItemId");
  const playCountIndex = data.colums.findIndex((i: string) => i == "PlayCount");
  const playCounts = new Map<string, number>();
  data.results.forEach((result: string[]) => {
    playCounts.set(result[itemIdIndex], Number(result[playCountIndex]) || 0);
  });

  // Hidden items are dropped here, as before; the counts are attached after.
  const items = await getItemDtosByIds(Array.from(playCounts.keys()));
  return items
    .map((item: SimpleItemDto) => ({
      item,
      playCount: playCounts.get(item.id ?? "") ?? 0,
    }))
    .sort((a, b) => b.playCount - a.playCount);
};

export type AlbumPlayDto = {
  // The album, shown with the art and year of its tracks.
  item: SimpleItemDto;
  // Plays of the album's tracks in the selected timeframe.
  playCount: number;
  // Different tracks of the album played in the timeframe.
  songCount: number;
};

// Albums by the plays of their tracks, most played first; a tie keeps the album whose
// track ranks higher. Tracks with no album are left out. Pure, so the songs query feeds it.
export const rankAlbums = (audios: AudioPlayDto[]): AlbumPlayDto[] => {
  const albums = new Map<string, { tracks: SimpleItemDto[]; plays: number }>();
  for (const { item, playCount } of audios) {
    if (!item.albumId) continue;
    const album = albums.get(item.albumId) ?? { tracks: [], plays: 0 };
    album.tracks.push(item);
    album.plays += playCount;
    albums.set(item.albumId, album);
  }
  return Array.from(albums, ([albumId, { tracks, plays }]) => {
    const top = tracks[0];
    // A track that shows its album's art says the album has art; otherwise use the top
    // track's own fallback (its art, else the artist's), so no missing image is requested.
    const imageId =
      tracks.find((track) => track.imageId === albumId)?.imageId ?? top.imageId;
    const productionYear = tracks.find(
      (track) => (track.productionYear ?? 0) > 0
    )?.productionYear;
    return {
      item: {
        id: albumId,
        name: top.album ?? top.name,
        artist: top.artist,
        imageId,
        productionYear,
      },
      playCount: plays,
      songCount: tracks.length,
    };
  }).sort((a, b) => b.playCount - a.playCount);
};

export const listMusicVideos = async (): Promise<SimpleItemDto[]> => {
  const userId = await getCurrentUserId();
  const startDate = getStartDate();
  const endDate = getEndDate();

  const queryString = `
  SELECT ROWID, *
  FROM PlaybackActivity
  WHERE UserId = '${userId}'
  AND ItemType = 'MusicVideo'
  AND DateCreated > '${formatDateForSql(startDate)}'
  AND DateCreated <= '${formatEndDateForSql(endDate)}'
  ORDER BY rowid DESC
  `;
  const data = await playbackReportingSqlRequest(queryString);

  const itemIdIndex = data.colums.findIndex((i: string) => i == "ItemId");
  const movieItemIds = data.results
    .map((result: string[]) => result[itemIdIndex])
    .filter(
      (value: string, index: number, self: string[]) =>
        self.indexOf(value) === index
    );
  return getItemDtosByIds(movieItemIds);
};
