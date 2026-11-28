import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useShows } from "@/hooks/queries/useShows";
import { LoadingSpinner } from "../LoadingSpinner";
import { MovieCard } from "./MoviesReviewPage/MovieCard";
import { Subtitle, Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { SimpleItemDto } from "@/lib/queries";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";

export default function OldestShowPage() {
  const query = useShows();
  const view = usePageView(query);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor="var(--lime-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState title="No Show History" backgroundColor="var(--lime-8)" />
    );
  const shows = view.data;

  const sortedShows = [...shows].sort(
    (a: { item: SimpleItemDto }, b: { item: SimpleItemDto }) => {
      const aDate = new Date(a.item.date ?? new Date());
      const bDate = new Date(b.item.date ?? new Date());
      return aDate.getTime() - bDate.getTime();
    }
  );

  const show = sortedShows[0];

  return (
    <PageContainer backgroundColor="var(--lime-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Oldest Show You Watched
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              The most classic series you enjoyed
            </p>
            <Subtitle as={motion.p} variants={itemVariants}>
              Released in {show.item.productionYear}
            </Subtitle>
          </div>

          <Grid
            columns={{ initial: "1", sm: "1", md: "1", lg: "1" }}
            gap="4"
            style={{ justifyItems: "center" }}
          >
            <MovieCard
              item={show.item}
              episodeCount={show.episodeCount}
              playbackTime={show.playbackTime}
            />
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
