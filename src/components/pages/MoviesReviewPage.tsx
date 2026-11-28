import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useMovies } from "@/hooks/queries/useMovies";
import { MovieCard } from "./MoviesReviewPage/MovieCard";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import { HiddenItemsNotice } from "@/features/hidden/HiddenItemsNotice";
import { LoadingSpinner } from "../LoadingSpinner";

export default function MoviesReviewPage() {
  const query = useMovies();
  const { visible, hide } = useHiddenItems();
  const view = usePageView(query, (movies) => visible(movies).length === 0);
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
      <EmptyState title="No Movies Watched" backgroundColor="var(--purple-8)" />
    );
  const visibleMovies = visible(view.data);

  return (
    <PageContainer backgroundColor="var(--purple-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              You Watched {visibleMovies.length} Movies
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              Your complete movie viewing history
            </p>
          </div>

          <Grid columns={{ initial: "2", sm: "3", md: "4", lg: "5" }} gap="4">
            {visibleMovies.map(
              (movie: { id?: string; name?: string | null }) => (
                <MovieCard
                  key={movie.id}
                  item={movie}
                  onHide={() => hide(movie.id ?? "")}
                />
              )
            )}
          </Grid>
          <HiddenItemsNotice items={view.data} />
        </Grid>
      </Container>
    </PageContainer>
  );
}
