import {
  BaseItemPerson,
  NameGuidPair,
} from "@jellyfin/sdk/lib/generated-client";

export type SimpleItemDto = {
  id?: string;
  parentId?: string | null;
  name?: string | null;
  date?: string | null;
  communityRating?: number | null;
  productionYear?: number | null;
  people?: BaseItemPerson[] | null;
  genres?: string[] | null;
  genreItems?: NameGuidPair[] | null;
  durationSeconds?: number;
  // Item whose Primary image to show. Tracks often have none of their own.
  imageId?: string | null;
  // First credited artist of a track, for the share cards.
  artist?: string | null;
  // The album a track belongs to, for the top albums.
  albumId?: string | null;
  album?: string | null;
};

export interface PunchCardData {
  dayOfWeek: number;
  hour: number;
  count: number;
}

export interface CalendarData {
  value: number;
  day: string;
}

export type UnfinishedShowDto = {
  item: SimpleItemDto;
  watchedEpisodes: number;
  totalEpisodes: number;
  lastWatchedDate: Date;
};
