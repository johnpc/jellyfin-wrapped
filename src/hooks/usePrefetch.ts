import { prefetchProgress, type PrefetchProgress } from "@/state/prefetch";
import type { MediaKind } from "@/state/story";
import { useLibraryKinds } from "./queries/useLibraryKinds";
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
import { useBooks } from "./queries/useBooks";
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
  const libraries = useLibraryKinds();
  const steps: {
    message: string;
    query: { status: "pending" | "success" | "error" };
    // Skipped when none of these libraries is visible to the user.
    requires?: MediaKind[];
  }[] = [
    // The libraries decide which of the steps below are worth waiting for.
    { message: "Checking your libraries...", query: libraries },
    // The pages the story opens on come first.
    {
      message: "Ranking your top ten...",
      query: useTopTen(),
      requires: ["movies", "shows"],
    },
    {
      message: "Finding what you watched first...",
      query: useFirstWatched(),
      requires: ["movies", "shows"],
    },
    {
      message: "Counting your movies...",
      query: useMovies(),
      requires: ["movies"],
    },
    {
      message: "Counting your shows...",
      query: useShows(),
      requires: ["shows"],
    },
    {
      message: "Finding your favorite actors...",
      query: useFavoriteActors(),
      requires: ["movies", "shows"],
    },
    {
      message: "Finding your favorite directors...",
      query: useFavoriteDirectors(),
      requires: ["movies", "shows"],
    },
    {
      message: "Listening to your music...",
      query: useAudio(),
      requires: ["music"],
    },
    {
      message: "Checking live TV...",
      query: useLiveTvChannels(),
      requires: ["liveTv"],
    },
    {
      message: "Finding unfinished shows...",
      query: useUnfinishedShows(),
      requires: ["shows"],
    },
    {
      message: "Rolling the music videos...",
      query: useMusicVideos(),
      requires: ["musicVideos"],
    },
    {
      message: "Opening your books...",
      query: useBooks(),
      requires: ["books"],
    },
    {
      message: "Reading your viewing patterns...",
      query: useViewingPatterns(),
    },
    {
      message: "Tallying up the episodes...",
      query: useMonthlyShowStats(),
      requires: ["shows"],
    },
    {
      message: "Adding up your watch time...",
      query: useMinutesPlayedPerDay(),
    },
    { message: "Checking your devices...", query: useDeviceStats() },
    { message: "Filling in the calendar...", query: useCalendar() },
    {
      message: "Checking what's new in the library...",
      query: useNewThisYear(),
      requires: ["movies", "shows"],
    },
  ];
  // Until the libraries are known, or when they cannot be listed, every step counts.
  const kinds = libraries.data;
  const wanted = steps.filter(
    (step) =>
      !kinds ||
      !step.requires ||
      step.requires.some((kind) => kinds.includes(kind))
  );
  return prefetchProgress(
    wanted.map(({ message, query }) => ({ message, status: query.status }))
  );
}
