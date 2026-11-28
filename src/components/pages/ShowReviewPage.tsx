import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";

import { useShows } from "@/hooks/queries/useShows";
import { MovieCard } from "./MoviesReviewPage/MovieCard";
import { LoadingSpinner } from "../LoadingSpinner";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import { HiddenItemsNotice } from "@/features/hidden/HiddenItemsNotice";

export default function ShowReviewPage() {
  const query = useShows();
  const { visible, hide } = useHiddenItems();
  const view = usePageView(
    query,
    (shows) => visible(shows.map((s) => s.item)).length === 0
  );
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor="var(--yellow-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState title="No Shows Watched" backgroundColor="var(--yellow-8)" />
    );
  const visibleShows = view.data.filter(
    (show) => visible([show.item]).length > 0
  );

  return (
    <PageContainer backgroundColor="var(--yellow-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              You Watched {visibleShows.length} Shows
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              All the TV series you enjoyed this year
            </p>
          </div>

          <Grid columns={{ initial: "2", sm: "3", md: "4", lg: "5" }} gap="4">
            {visibleShows
              .slice(0, 20)
              .map(
                (show: {
                  item: { id?: string };
                  episodeCount: number;
                  playbackTime: number;
                }) => (
                  <MovieCard
                    key={show.item.id}
                    item={show.item}
                    episodeCount={show.episodeCount}
                    playbackTime={show.playbackTime}
                    onHide={() => hide(show.item.id ?? "")}
                  />
                )
              )}
          </Grid>
          <HiddenItemsNotice items={view.data.map((show) => show.item)} />
        </Grid>
      </Container>
    </PageContainer>
  );
}
