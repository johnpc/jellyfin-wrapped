import { useTopTen } from "@/hooks/queries/useTopTen";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ContentImage } from "@/components/ContentImage";
import { RankBadge } from "@/components/RankBadge";
import { formatWatchTime } from "@/lib/time-helpers";
import { TopMovieDto } from "@/lib/queries/top-movies";
import { SimpleItemDto } from "@/lib/queries";
import PageContainer from "@/components/PageContainer";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import { usePageView } from "@/hooks/usePageView";
import { TopTenShareCard } from "@/components/share/cards/TopTenShareCard";
import { formatTimeframeLabel, getCurrentTimeframe } from "@/lib/timeframe";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Title } from "@/components/ui/styled";

export const TopTen = () => {
  const year = new Date().getFullYear();
  const query = useTopTen();
  const view = usePageView(
    query,
    (top) => top.movies.length === 0 && top.shows.length === 0
  );
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor="var(--purple-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="Nothing Watched Yet"
        message="No movies or shows were played in this timeframe."
        backgroundColor="var(--purple-8)"
      />
    );
  const data = view.data;
  const both = data.movies.length > 0 && data.shows.length > 0;

  return (
    <PageContainer
      backgroundColor="var(--purple-8)"
      shareCard={
        <TopTenShareCard
          movies={data.movies}
          shows={data.shows}
          subtitle={formatTimeframeLabel(getCurrentTimeframe())}
        />
      }
    >
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1}>Your Top 10 of {year}</Title>
          </div>

          <Grid
            columns={{ initial: "1", md: both ? "2" : "1" }}
            gap="6"
            // One list is as wide as one of two columns, not the whole page.
            style={both ? undefined : { maxWidth: "36rem", margin: "0 auto" }}
          >
            {data.movies.length > 0 && (
              <div>
                <h2
                  style={{
                    fontSize: "2rem",
                    fontWeight: "bold",
                    marginBottom: "1.5rem",
                    color: "white",
                  }}
                >
                  Top Movies
                </h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  {data.movies.map((movie: TopMovieDto, index: number) => (
                    <div
                      key={movie.item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        backgroundColor: "rgba(255, 255, 255, 0.1)",
                        borderRadius: "8px",
                        padding: "1rem",
                      }}
                    >
                      <RankBadge rank={index + 1} />
                      <ContentImage item={movie.item} />
                      <div style={{ flex: 1 }}>
                        <h3
                          style={{
                            fontWeight: 600,
                            fontSize: "1.125rem",
                            color: "white",
                          }}
                        >
                          {movie.item.name}
                        </h3>
                        <p
                          style={{
                            fontSize: "0.875rem",
                            color: "rgba(255, 255, 255, 0.7)",
                          }}
                        >
                          {formatWatchTime(movie.playbackTime / 60)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.shows.length > 0 && (
              <div>
                <h2
                  style={{
                    fontSize: "2rem",
                    fontWeight: "bold",
                    marginBottom: "1.5rem",
                    color: "white",
                  }}
                >
                  Top Shows
                </h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  {data.shows.map(
                    (
                      show: {
                        item: SimpleItemDto;
                        episodeCount: number;
                        playbackTime: number;
                      },
                      index: number
                    ) => (
                      <div
                        key={show.item.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "1rem",
                          backgroundColor: "rgba(255, 255, 255, 0.1)",
                          borderRadius: "8px",
                          padding: "1rem",
                        }}
                      >
                        <RankBadge rank={index + 1} />
                        <ContentImage item={show.item} />
                        <div style={{ flex: 1 }}>
                          <h3
                            style={{
                              fontWeight: 600,
                              fontSize: "1.125rem",
                              color: "white",
                            }}
                          >
                            {show.item.name}
                          </h3>
                          <p
                            style={{
                              fontSize: "0.875rem",
                              color: "rgba(255, 255, 255, 0.7)",
                            }}
                          >
                            {show.episodeCount} episodes •{" "}
                            {formatWatchTime(show.playbackTime / 60)}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
};
