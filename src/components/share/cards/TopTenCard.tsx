import { useTopTen } from "@/hooks/queries/useTopTen";
import { formatTimeframeLabel, getCurrentTimeframe } from "@/lib/timeframe";
import { TopTenShareCard } from "./TopTenShareCard";

// Drawn on the app's own purple gradient, so it does not use the page's colour.
export function TopTenCard() {
  const { data } = useTopTen();
  if (!data || (!data.movies.length && !data.shows.length)) return null;
  return (
    <TopTenShareCard
      movies={data.movies}
      shows={data.shows}
      subtitle={formatTimeframeLabel(getCurrentTimeframe())}
    />
  );
}
