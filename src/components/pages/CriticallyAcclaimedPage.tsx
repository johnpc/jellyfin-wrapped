import EmptyState from "../EmptyState";
import { Container, Grid, Text, Card, Flex } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { useMovies } from "@/hooks/queries/useMovies";
import { useShows } from "@/hooks/queries/useShows";
import { LoadingSpinner } from "../LoadingSpinner";
import { ContentImage } from "../ContentImage";
import { getTopRatedContent, TopContent } from "@/lib/rating-helpers";
import PageContainer from "../PageContainer";
import { usePageViews, retryAll } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";

export default function CriticallyAcclaimedPage() {
  const movies = useMovies();
  const shows = useShows();
  const view = usePageViews(
    [movies, shows],
    ([m, s]) => getTopRatedContent(m, s).length === 0
  );
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={retryAll([movies, shows])}
        backgroundColor="var(--cyan-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Critically Acclaimed Titles"
        backgroundColor="var(--cyan-8)"
      />
    );
  const topContent = getTopRatedContent(...view.data);

  return (
    <PageContainer backgroundColor="var(--cyan-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Critically Acclaimed Content You Watched
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              Highly-rated movies and shows from your viewing history
            </p>
          </div>

          <Grid columns={{ initial: "1", sm: "2" }} gap="4">
            {topContent.map((content: TopContent) => (
              <Card key={content.item.id}>
                <Flex gap="4" align="center">
                  <ContentImage item={content.item} />
                  <Flex direction="column" gap="2">
                    <Text size="5" weight="bold">
                      {content.item.name}
                    </Text>
                    <Text size="3" color="gray">
                      {content.type === "movie" ? "Movie" : "TV Show"}
                    </Text>
                    <Text size="4" weight="bold" color="amber">
                      ⭐ {content.item.communityRating?.toFixed(1)} / 10
                    </Text>
                    {content.item.productionYear &&
                      content.item.productionYear > 0 && (
                        <Text size="2" color="gray">
                          {content.item.productionYear}
                        </Text>
                      )}
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
