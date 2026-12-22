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

/** One audiobook, with every part (chapter file) it was listened to in. */
export type BookPlayDto = {
  /** The book: a part's album title and author stand in for the whole. */
  item: SimpleItemDto;
  /** Seconds listened in the timeframe, over every part. */
  seconds: number;
  /** Plays recorded by the Playback Reporting plugin. */
  playCount: number;
  /** Parts (files) of the book that were played. */
  parts: number;
};

type PartPlay = { item: SimpleItemDto; seconds: number; playCount: number };

// A book is one file, or one per chapter: parts share an album title and author.
const bookKey = (item: SimpleItemDto): string =>
  item.albumId ??
  (item.album ? `${item.album}|${item.artist ?? ""}` : (item.id ?? ""));

/** Parts rolled up into books, most listened first. */
export const rankBooks = (parts: readonly PartPlay[]): BookPlayDto[] => {
  const books = new Map<string, BookPlayDto>();
  for (const { item, seconds, playCount } of parts) {
    const key = bookKey(item);
    const book = books.get(key);
    if (book) {
      book.seconds += seconds;
      book.playCount += playCount;
      book.parts += 1;
      // Prefer a part that has art of its own.
      if (!book.item.imageId && item.imageId) book.item.imageId = item.imageId;
      continue;
    }
    books.set(key, {
      item: {
        ...item,
        id: item.albumId ?? item.id,
        name: item.album ?? item.name,
      },
      seconds,
      playCount,
      parts: 1,
    });
  }
  return [...books.values()].sort(
    (a, b) => b.seconds - a.seconds || b.playCount - a.playCount
  );
};

// Audiobooks listened to in the timeframe. The plugin logs a row per play with the
// seconds played, so the time per part is the sum of its rows.
export const listBooks = async (): Promise<BookPlayDto[]> => {
  const userId = await getCurrentUserId();
  const startDate = getStartDate();
  const endDate = getEndDate();

  const queryString = `
  SELECT ItemId, COUNT(*) AS PlayCount, SUM(PlayDuration) AS Seconds
  FROM PlaybackActivity
  WHERE UserId = '${userId}'
  AND ItemType = 'AudioBook'
  AND DateCreated > '${formatDateForSql(startDate)}'
  AND DateCreated <= '${formatEndDateForSql(endDate)}'
  GROUP BY ItemId
  ORDER BY Seconds DESC
  `;
  const data = await playbackReportingSqlRequest(queryString);

  const itemIdIndex = data.colums.indexOf("ItemId");
  const playCountIndex = data.colums.indexOf("PlayCount");
  const secondsIndex = data.colums.indexOf("Seconds");
  const plays = new Map<string, { playCount: number; seconds: number }>();
  for (const row of data.results) {
    plays.set(row[itemIdIndex], {
      playCount: Number(row[playCountIndex]) || 0,
      seconds: Number(row[secondsIndex]) || 0,
    });
  }

  // Hidden items are dropped here; the plays are attached after.
  const items = await getItemDtosByIds([...plays.keys()]);
  return rankBooks(
    items.map((item) => ({
      item,
      ...(plays.get(item.id ?? "") ?? { playCount: 0, seconds: 0 }),
    }))
  );
};

/** Whole hours listened, for headings. */
export const hoursListened = (books: readonly BookPlayDto[]): number =>
  Math.round(books.reduce((sum, book) => sum + book.seconds, 0) / 3600);
