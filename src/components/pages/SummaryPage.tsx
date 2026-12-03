import { useRef } from "react";
import { Container, VisuallyHidden } from "@radix-ui/themes";
import PageContainer from "@/components/PageContainer";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import { retryAll, usePageViews } from "@/hooks/usePageView";
import { useTopTen } from "@/hooks/queries/useTopTen";
import { useMinutesPlayedPerDay } from "@/hooks/queries/useMinutesPlayedPerDay";
import { useMovies } from "@/hooks/queries/useMovies";
import { useShows } from "@/hooks/queries/useShows";
import { useAudio } from "@/hooks/queries/useAudio";
import { getCurrentTimeframe } from "@/lib/timeframe";
import { SummaryCard } from "./SummaryPage/SummaryCard";
import { totalHours } from "./SummaryPage/totalHours";

export default function SummaryPage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const timeframe = getCurrentTimeframe();
  const top = useTopTen();
  const minutes = useMinutesPlayedPerDay();
  const movies = useMovies();
  const shows = useShows();
  const audio = useAudio();

  const view = usePageViews([top, minutes]);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={retryAll([top, minutes])}
        backgroundColor="var(--indigo-8)"
      />
    );

  return (
    <PageContainer
      backgroundColor="var(--indigo-8)"
      shareRef={cardRef}
      showTimeframe={false}
    >
      <Container size="1" p="4">
        <VisuallyHidden asChild>
          <h1>Your summary: {timeframe.name}</h1>
        </VisuallyHidden>
        <SummaryCard
          ref={cardRef}
          timeframe={timeframe}
          hours={totalHours(minutes.data ?? [])}
          topMovie={top.data?.movies[0]?.item}
          topShow={top.data?.shows[0]?.item}
          movies={movies.data?.length ?? 0}
          shows={shows.data?.length ?? 0}
          songs={audio.data?.length ?? 0}
        />
      </Container>
    </PageContainer>
  );
}
