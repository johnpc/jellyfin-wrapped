import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useMovies } from "@/hooks/queries/useMovies";
import { useShows } from "@/hooks/queries/useShows";
import { LoadingSpinner } from "../LoadingSpinner";
import { MovieCard } from "./MoviesReviewPage/MovieCard";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { getTopGenre } from "@/lib/genre-helpers";
import PageContainer from "../PageContainer";
import { usePageViews, retryAll } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import type { SimpleItemDto } from "@/lib/queries";

export default function GenreReviewPage() {
  const movies = useMovies();
  const shows = useShows();
  const { visible, hide } = useHiddenItems();
  const topGenreOf = ([m, s]: [SimpleItemDto[], { item: SimpleItemDto }[]]) =>
    getTopGenre(visible(m), visible(s.map((show) => show.item)));
  const view = usePageViews([movies, shows], (data) => !topGenreOf(data));
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={retryAll([movies, shows])}
        backgroundColor="var(--pink-8)"
      />
    );
  if (view.kind === "empty")
    return <EmptyState title="No Genre Data" backgroundColor="var(--pink-8)" />;
  const topGenreData = topGenreOf(view.data);
  if (!topGenreData) return null;

  return (
    <PageContainer backgroundColor="var(--pink-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Your Top Genre: {topGenreData.genre}
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              The genre you watched most this year
            </p>
            <p
              style={{
                fontSize: "1.5rem",
                color: "white",
                marginTop: "0.5rem",
              }}
            >
              {topGenreData.count} items watched
            </p>
          </div>

          <Grid columns={{ initial: "2", sm: "3", md: "4", lg: "5" }} gap="4">
            {topGenreData.items.slice(0, 20).map((item: { id?: string }) => (
              <MovieCard
                key={item.id}
                item={item}
                onHide={() => hide(item.id ?? "")}
              />
            ))}
          </Grid>

          {topGenreData.honorableMentions.length > 0 && (
            <div style={{ textAlign: "center", marginTop: "2rem" }}>
              <h2
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "white",
                  marginBottom: "1rem",
                }}
              >
                Honorable Mentions
              </h2>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "2rem",
                  flexWrap: "wrap",
                }}
              >
                {topGenreData.honorableMentions.map((mention) => (
                  <div key={mention.genre} style={{ color: "white" }}>
                    <div style={{ fontSize: "1.25rem", fontWeight: "600" }}>
                      {mention.genre}
                    </div>
                    <div style={{ fontSize: "1rem", opacity: 0.8 }}>
                      {mention.count} items
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Grid>
      </Container>
    </PageContainer>
  );
}
