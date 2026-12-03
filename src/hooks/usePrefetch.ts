import { prefetchProgress, type PrefetchProgress } from "@/state/prefetch";
import { useTopTen } from "./queries/useTopTen";
import { useFirstWatched } from "./queries/useFirstWatched";
import { useMovies } from "./queries/useMovies";
import { useShows } from "./queries/useShows";
import { useFavoriteActors } from "./queries/useFavoriteActors";
import { useFavoriteDirectors } from "./queries/useFavoriteDirectors";
import { useAudio } from "./queries/useAudio";
import { useLiveTvChannels } from "./queries/useLiveTvChannels";
import { useUnfinishedShows } from "./queries/useUnfinishedShows";
import { useMusicVideos } from "./queries/useMusicVideos";
import { useViewingPatterns } from "./queries/useViewingPatterns";
import { useMonthlyShowStats } from "./queries/useMonthlyShowStats";
import { useMinutesPlayedPerDay } from "./queries/useMinutesPlayedPerDay";
import { useDeviceStats } from "./queries/useDeviceStats";
import { useCalendar } from "./queries/useCalendar";
import { useNewThisYear } from "./queries/useNewThisYear";

/**
 * Runs every page's query up front so the story opens without waiting, and
 * reports progress. A failed step counts as done; its page shows the error.
 */
export function usePrefetch(): PrefetchProgress {
  const steps = [
    // The pages the story opens on come first.
    { message: "Ranking your top ten...", query: useTopTen() },
    { message: "Finding what you watched first...", query: useFirstWatched() },
    { message: "Counting your movies...", query: useMovies() },
    { message: "Counting your shows...", query: useShows() },
    { message: "Finding your favorite actors...", query: useFavoriteActors() },
    {
      message: "Finding your favorite directors...",
      query: useFavoriteDirectors(),
    },
    { message: "Listening to your music...", query: useAudio() },
    { message: "Checking live TV...", query: useLiveTvChannels() },
    { message: "Finding unfinished shows...", query: useUnfinishedShows() },
    { message: "Rolling the music videos...", query: useMusicVideos() },
    {
      message: "Reading your viewing patterns...",
      query: useViewingPatterns(),
    },
    { message: "Tallying up the episodes...", query: useMonthlyShowStats() },
    {
      message: "Adding up your watch time...",
      query: useMinutesPlayedPerDay(),
    },
    { message: "Checking your devices...", query: useDeviceStats() },
    { message: "Filling in the calendar...", query: useCalendar() },
    {
      message: "Checking what's new in the library...",
      query: useNewThisYear(),
    },
  ];
  return prefetchProgress(
    steps.map(({ message, query }) => ({ message, status: query.status }))
  );
}
