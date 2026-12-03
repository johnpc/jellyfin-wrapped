import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useFavoriteDirectors } from "@/hooks/queries/useFavoriteDirectors";
import { LoadingSpinner } from "../LoadingSpinner";
import { ActorCard } from "./MoviesReviewPage/ActorCard";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";

export default function FavoriteDirectorsPage() {
  const query = useFavoriteDirectors();
  const view = usePageView(query);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor="var(--jade-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Favorite Directors Yet"
        backgroundColor="var(--jade-8)"
      />
    );
  const favoriteDirectors = view.data;

  return (
    <PageContainer backgroundColor="var(--jade-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Your Favorite Directors
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              The directors behind the most of what you watched
            </p>
          </div>

          <Grid columns={{ initial: "2", sm: "3", md: "4", lg: "5" }} gap="4">
            {favoriteDirectors.slice(0, 20).map((director) => (
              <ActorCard
                key={director.details.Id ?? director.name}
                name={director.name}
                count={director.count}
                details={director.details}
                seenInMovies={director.seenInMovies}
                seenInShows={director.seenInShows}
                summary={`You watched ${director.count} titles directed by ${director.name}`}
              />
            ))}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
