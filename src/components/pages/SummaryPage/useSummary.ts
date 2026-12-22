import { retryAll, usePageViews } from "@/hooks/usePageView";
import { useTopTen } from "@/hooks/queries/useTopTen";
import { useMinutesPlayedPerDay } from "@/hooks/queries/useMinutesPlayedPerDay";
import { useMovies } from "@/hooks/queries/useMovies";
import { useShows } from "@/hooks/queries/useShows";
import { useAudio } from "@/hooks/queries/useAudio";
import { getCurrentTimeframe } from "@/lib/timeframe";
import { totalHours } from "./totalHours";

/** What the summary card says, for the page and for its share image. */
export function useSummary() {
  const top = useTopTen();
  const minutes = useMinutesPlayedPerDay();
  const movies = useMovies();
  const shows = useShows();
  const audio = useAudio();
  return {
    view: usePageViews([top, minutes]),
    retry: retryAll([top, minutes]),
    summary: {
      timeframe: getCurrentTimeframe(),
      hours: totalHours(minutes.data ?? []),
      topMovie: top.data?.movies[0]?.item,
      topShow: top.data?.shows[0]?.item,
      movies: movies.data?.length ?? 0,
      shows: shows.data?.length ?? 0,
      songs: audio.data?.length ?? 0,
    },
  };
}
