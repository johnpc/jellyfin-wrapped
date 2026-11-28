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

export type TopMovieDto = {
  item: SimpleItemDto;
  // Seconds watched in the selected timeframe.
  playbackTime: number;
};

// Movies ranked by time watched in the timeframe; each play is capped at the runtime.
export const listTopMovies = async (): Promise<TopMovieDto[]> => {
  const userId = await getCurrentUserId();
  const data = await playbackReportingSqlRequest(`
SELECT ItemId, PlayDuration
FROM PlaybackActivity
WHERE UserId = '${userId}'
AND ItemType = 'Movie'
AND DateCreated > '${formatDateForSql(getStartDate())}'
AND DateCreated <= '${formatEndDateForSql(getEndDate())}'
`);

  const itemIdIndex = data.colums.indexOf("ItemId");
  const durationIndex = data.colums.indexOf("PlayDuration");
  const movieItemIds = data.results
    .map((result: string[]) => result[itemIdIndex])
    .filter(
      (value: string, index: number, self: string[]) =>
        self.indexOf(value) === index
    );
  const items = await getItemDtosByIds(movieItemIds);

  const runtimes = new Map(
    items.map((item) => [item.id, item.durationSeconds])
  );
  const watched = new Map<string, number>();
  for (const result of data.results) {
    const id = result[itemIdIndex];
    const duration = Math.max(0, parseInt(result[durationIndex]) || 0);
    // A movie with no known runtime is not capped.
    const capped = Math.min(duration, runtimes.get(id) || duration);
    watched.set(id, (watched.get(id) ?? 0) + capped);
  }

  return items
    .map((item) => ({ item, playbackTime: watched.get(item.id ?? "") ?? 0 }))
    .sort((a, b) => b.playbackTime - a.playbackTime);
};
