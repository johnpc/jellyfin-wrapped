import EmptyState from "../EmptyState";
import { Container, Grid, Card, Text } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { useMonthlyShowStats } from "@/hooks/queries/useMonthlyShowStats";
import { LoadingSpinner } from "../LoadingSpinner";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { format } from "date-fns";
import { SimpleItemDto } from "@/lib/queries";
import { formatWatchTime } from "@/lib/time-helpers";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";

const BACKGROUND = "var(--bronze-8)";

type MonthlyShowStats = {
  month: Date;
  topShow: { item: SimpleItemDto; watchTimeMinutes: number };
  totalWatchTimeMinutes: number;
};

function MonthCard({ stat }: { stat: MonthlyShowStats }) {
  const posterUrl = useItemImageUrl(stat.topShow.item.id);
  return (
    <Card>
      {posterUrl && (
        <img
          src={posterUrl}
          alt={stat.topShow.item.name ?? ""}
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
        <Text size="3" weight="bold">
          {format(stat.month, "MMMM yyyy")}
        </Text>
        <Text size="4" weight="bold">
          {stat.topShow.item.name}
        </Text>
        <Text size="2" color="gray">
          {formatWatchTime(stat.topShow.watchTimeMinutes)}
        </Text>
      </div>
    </Card>
  );
}

export default function ShowOfTheMonthPage() {
  const query = useMonthlyShowStats();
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
      <EmptyState
        title="No Show of the Month Data"
        message="Only whole months are ranked, and this timeframe has none with a show watched."
        backgroundColor={BACKGROUND}
      />
    );
  const stats = view.data;

  return (
    <PageContainer backgroundColor={BACKGROUND}>
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Your Top Show Each Month
            </Title>
            <Text size="4" color="gray" style={{ marginTop: "8px" }}>
              The show you watched the most in each whole month
            </Text>
          </div>

          <Grid columns={{ initial: "1", sm: "2", md: "3" }} gap="4">
            {stats.map((stat) => (
              <MonthCard key={stat.month.toISOString()} stat={stat} />
            ))}
          </Grid>
        </Grid>
      </Container>
    </PageContainer>
  );
}
