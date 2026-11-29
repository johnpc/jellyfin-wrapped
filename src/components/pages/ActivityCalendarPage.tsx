import { ResponsiveCalendar } from "@nivo/calendar";
import EmptyState from "../EmptyState";
import { Card } from "@/components/ui/card";
import { Container } from "@radix-ui/themes";
import { useTimeframe } from "@/features/timeframe/useTimeframe";
import { Title } from "../ui/styled";
import { motion } from "framer-motion";
import { useCalendar } from "@/hooks/queries/useCalendar";
import { LoadingSpinner } from "../LoadingSpinner";
import { useIsMobile } from "@/hooks/useIsMobile";
import PageContainer from "../PageContainer";
import { usePageView } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";

export default function ActivityCalendarPage() {
  const isMobile = useIsMobile();
  const { selected } = useTimeframe();
  const query = useCalendar();
  const view = usePageView(query);
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={() => void query.refetch()}
        backgroundColor="var(--indigo-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Viewing Activity"
        backgroundColor="var(--indigo-8)"
      />
    );
  const data = view.data;

  return (
    <PageContainer backgroundColor="var(--indigo-8)">
      <Container size="4" p="4">
        <Card className="p-6">
          <Title as={motion.h1} className="text-2xl font-bold mb-4">
            Your Viewing Activity
          </Title>
          <p
            style={{
              fontSize: "1.125rem",
              color: "rgba(255, 255, 255, 0.9)",
              marginBottom: "1rem",
            }}
          >
            A calendar view of your daily viewing patterns
          </p>
          {/* On narrow screens the calendar spans the card, for room between month labels. */}
          <div
            className="-mx-6 sm:mx-0"
            style={{ height: isMobile ? "300px" : "500px" }}
          >
            <ResponsiveCalendar
              data={data}
              // Dates, not strings: nivo reads "yyyy-MM-dd" as UTC midnight, which is
              // the day before west of Greenwich and would draw an extra empty year.
              from={selected.startDate}
              to={selected.endDate}
              emptyColor="#eeeeee"
              colors={["#61cdbb", "#97e3d5", "#e8c1a0", "#f47560"]}
              margin={
                isMobile
                  ? { top: 20, right: 20, bottom: 20, left: 20 }
                  : { top: 40, right: 40, bottom: 40, left: 40 }
              }
              yearSpacing={40}
              monthBorderColor="#ffffff"
              dayBorderWidth={2}
              dayBorderColor="#ffffff"
              // White labels on the dark card; the tooltip is a white box.
              theme={{
                text: { fill: "#ffffff" },
                tooltip: { container: { color: "#1c2024" } },
              }}
            />
          </div>
        </Card>
      </Container>
    </PageContainer>
  );
}
