import EmptyState from "../EmptyState";
import { Container, Grid, Card, Text } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useUnfinishedShows } from "@/hooks/queries/useUnfinishedShows";
import { LoadingSpinner } from "../LoadingSpinner";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { format } from "date-fns";
import { UnfinishedShowDto } from "@/lib/queries";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";

const BACKGROUND = "var(--plum-8)";

function UnfinishedShowCard({ show }: { show: UnfinishedShowDto }) {
  const posterUrl = useItemImageUrl(show.item.id);
  return (
    <Card>
      {posterUrl && (
        <img
          src={posterUrl}
          alt={show.item.name ?? ""}
          loading="lazy"
          style={{
            width: "100%",
            aspectRatio: "2/3", // holds the space, so images further down can wait
            objectFit: "cover",
            borderRadius: "8px",
            marginBottom: "12px",
          }}
        />
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <Text size="4" weight="bold">
          {show.item.name}
        </Text>
        <Text size="2" color="gray">
          {show.watchedEpisodes} / {show.totalEpisodes} episodes
        </Text>
        <Text size="1" color="gray">
          Last watched: {format(show.lastWatchedDate, "MMM d, yyyy")}
        </Text>
      </div>
    </Card>
  );
}

export default function UnfinishedShowsPage() {
  const query = useUnfinishedShows();
  const view = usePageView(query);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor={BACKGROUND}
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState title="No Unfinished Shows" backgroundColor={BACKGROUND} />
    );
  const shows = view.data;

  return (
    <PageContainer backgroundColor={BACKGROUND}>
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Shows You Started But Haven't Finished
            </Title>
            <Text size="4" color="gray" style={{ marginTop: "8px" }}>
              Series you began watching but haven't completed yet
            </Text>
          </div>

          <Grid columns={{ initial: "1", sm: "2", md: "3" }} gap="4">
            {shows.slice(0, 12).map((show) => (
              <UnfinishedShowCard key={show.item.id} show={show} />
            ))}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
