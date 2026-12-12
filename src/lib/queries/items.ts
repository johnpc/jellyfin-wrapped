import { getUserLibraryApi, getItemsApi } from "@jellyfin/sdk/lib/utils/api";
import { getAuthenticatedJellyfinApi } from "../jellyfin-api";
import {
  getCacheValue,
  setCacheValue,
  ITEM_CACHE_PREFIX,
  purgeOldItemCache,
} from "../cache";
import { getCurrentUserId, toReleaseYear } from "./utils";
import { SimpleItemDto } from "./types";
import { BaseItemDto } from "@jellyfin/sdk/lib/generated-client";

// Tracks rarely have art of their own. Use the track, else its album, else the artist,
// going by the image tags Jellyfin reports so we never request an image that is not there.
const pickImageId = (item: BaseItemDto): string | undefined => {
  if (item.Type !== "Audio") return item.Id;
  if (item.ImageTags?.Primary) return item.Id;
  if (item.AlbumId && item.AlbumPrimaryImageTag) return item.AlbumId;
  return (
    item.AlbumArtists?.[0]?.Id ??
    item.ArtistItems?.[0]?.Id ??
    item.AlbumId ??
    item.Id
  );
};

export const getItemDtosByIds = async (
  ids: string[]
): Promise<SimpleItemDto[]> => {
  purgeOldItemCache();
  const authenticatedApi = await getAuthenticatedJellyfinApi();
  const userId = await getCurrentUserId();
  const itemsApi = getUserLibraryApi(authenticatedApi);

  const filteredIds = ids.filter((id: string) => !!id);

  // Check cache first
  const cachedItems: SimpleItemDto[] = [];
  const uncachedIds: string[] = [];

  filteredIds.forEach((itemId) => {
    const cachedItem = getCacheValue(`${ITEM_CACHE_PREFIX}${itemId}`);
    if (cachedItem) {
      cachedItems.push(JSON.parse(cachedItem) as SimpleItemDto);
    } else {
      uncachedIds.push(itemId);
    }
  });

  // Batch fetch uncached items
  if (uncachedIds.length === 0) {
    return cachedItems;
  }

  try {
    const itemsApiInstance = getItemsApi(authenticatedApi);
    const BATCH_SIZE = 100;
    const CONCURRENT_BATCHES = 3;
    const fetchedItems: SimpleItemDto[] = [];

    // Process batches with controlled concurrency
    for (
      let i = 0;
      i < uncachedIds.length;
      i += BATCH_SIZE * CONCURRENT_BATCHES
    ) {
      const batchPromises = [];
      for (
        let j = 0;
        j < CONCURRENT_BATCHES && i + j * BATCH_SIZE < uncachedIds.length;
        j++
      ) {
        const start = i + j * BATCH_SIZE;
        const batch = uncachedIds.slice(start, start + BATCH_SIZE);
        batchPromises.push(
          itemsApiInstance.getItems({
            userId,
            ids: batch,
            fields: ["ParentId", "People", "Genres"],
          })
        );
      }

      const responses = await Promise.all(batchPromises);

      for (const response of responses) {
        const batchItems: SimpleItemDto[] = (
          (response as { data: { Items?: BaseItemDto[] } }).data.Items ?? []
        ).map((item: BaseItemDto) => {
          const ticks = item.RunTimeTicks ?? 0;
          const durationSeconds = Math.floor(ticks / 10000000);

          const simpleItem: SimpleItemDto = {
            id: item.Id,
            parentId: item.ParentId,
            name: item.Name,
            productionYear: toReleaseYear(item.ProductionYear),
            communityRating: item.CommunityRating,
            people: item.People,
            date: item.PremiereDate,
            genres: item.Genres,
            genreItems: item.GenreItems,
            durationSeconds,
            imageId: pickImageId(item),
            artist:
              item.AlbumArtists?.[0]?.Name ??
              item.Artists?.[0] ??
              item.ArtistItems?.[0]?.Name,
            albumId: item.AlbumId,
            album: item.Album,
          };

          setCacheValue(
            `${ITEM_CACHE_PREFIX}${item.Id}`,
            JSON.stringify(simpleItem)
          );
          return simpleItem;
        });

        fetchedItems.push(...batchItems);
      }
    }

    return [...cachedItems, ...fetchedItems];
  } catch {
    console.debug(`Batch fetch failed, falling back to individual requests`);

    // Fallback to individual requests if batch fails
    const itemPromises = uncachedIds.map(async (itemId: string) => {
      try {
        const item = await itemsApi.getItem({ itemId, userId });
        const ticks = item.data.RunTimeTicks ?? 0;
        const durationSeconds = Math.floor(ticks / 10000000);

        const simpleItem: SimpleItemDto = {
          id: item.data.Id,
          parentId: item.data.ParentId,
          name: item.data.Name,
          productionYear: toReleaseYear(item.data.ProductionYear),
          communityRating: item.data.CommunityRating,
          people: item.data.People,
          date: item.data.PremiereDate,
          genres: item.data.Genres,
          genreItems: item.data.GenreItems,
          durationSeconds,
          imageId: pickImageId(item.data),
          artist:
            item.data.AlbumArtists?.[0]?.Name ??
            item.data.Artists?.[0] ??
            item.data.ArtistItems?.[0]?.Name,
          albumId: item.data.AlbumId,
          album: item.data.Album,
        };
        setCacheValue(
          `${ITEM_CACHE_PREFIX}${itemId}`,
          JSON.stringify(simpleItem)
        );
        return simpleItem;
      } catch {
        console.debug(`Item ${itemId} not found, skipping`);
        return null;
      }
    });

    const fetchedItems = await Promise.all(itemPromises);
    return [
      ...cachedItems,
      ...fetchedItems.filter((item): item is SimpleItemDto => item !== null),
    ];
  }
};
