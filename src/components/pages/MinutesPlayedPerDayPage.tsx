import EmptyState from "../EmptyState";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { useMinutesPlayedPerDay } from "@/hooks/queries/useMinutesPlayedPerDay";
import { useViewingPatterns } from "@/hooks/queries/useViewingPatterns";
import { useContainerWidth } from "@/hooks/useContainerWidth";
import { dayLabelFormat, daysInTimeframe } from "@/lib/days";
import { format, parseISO } from "date-fns";
import { LoadingSpinner } from "../LoadingSpinner";
import { LineChart } from "../charts/LineChart";
import { BarChart } from "../charts/BarChart";
import PageContainer from "../PageContainer";
import { usePageViews, retryAll } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CHART_COLORS = {
  timeOfDay: { line: "var(--blue-11)", area: "var(--blue-5)" },
  dayOfWeek: { bar: "var(--purple-11)" },
  activity: { line: "var(--orange-11)", area: "var(--orange-5)" },
};

export default function MinutesPlayedPerDayPage() {
  const [containerRef, containerWidth] = useContainerWidth();
  const playback = useMinutesPlayedPerDay();
  const patterns = useViewingPatterns();
  const view = usePageViews(
    [playback, patterns],
    ([days]) => days.length === 0
  );
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={retryAll([playback, patterns])}
        backgroundColor="var(--amber-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Daily Viewing Data"
        backgroundColor="var(--amber-8)"
      />
    );
  const [playbackData, viewingPatterns] = view.data;

  const chartWidth = Math.min(containerWidth - 40, 800);
  const chartHeight = 300;

  // Every day of the timeframe, so the axis is time and quiet days show as zero.
  const days = daysInTimeframe(playbackData);
  const dateFormat = dayLabelFormat(days);
  const activityData = days.map((d, i) => ({ x: i, y: d.minutes }));
  const dateOfDay = (index: number) =>
    days[index] ? format(parseISO(days[index].date), dateFormat) : "";

  const timeOfDayData = viewingPatterns.timeOfDay.map(
    (d: { hour: number; minutes: number }) => ({
      x: d.hour,
      y: d.minutes,
    })
  );

  const dayOfWeekData = viewingPatterns.dayOfWeek.map(
    (d: { day: number; minutes: number }) => ({
      label: dayNames[d.day],
      value: d.minutes,
    })
  );

  const totalMinutes = playbackData.reduce(
    (sum: number, d: { minutes: number }) => sum + d.minutes,
    0
  );
  const totalHours = Math.floor(totalMinutes / 60);

  return (
    <PageContainer backgroundColor="var(--amber-8)">
      <Container size="4" p="4" ref={containerRef}>
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              Your Viewing Activity
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              See when you watch the most throughout the day and week
            </p>
            <p style={{ fontSize: "1.5rem", marginTop: "1rem" }}>
              Total: {totalHours} hours
            </p>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <h3 style={{ textAlign: "center", marginBottom: "1rem" }}>
              Daily Activity
            </h3>
            <LineChart
              data={activityData}
              width={chartWidth}
              height={chartHeight}
              xLabel="Date"
              formatX={dateOfDay}
              yLabel="Minutes"
              lineColor={CHART_COLORS.activity.line}
              areaColor={CHART_COLORS.activity.area}
            />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <h3 style={{ textAlign: "center", marginBottom: "1rem" }}>
              Time of Day
            </h3>
            <LineChart
              data={timeOfDayData}
              width={chartWidth}
              height={chartHeight}
              xLabel="Hour"
              yLabel="Minutes"
              lineColor={CHART_COLORS.timeOfDay.line}
              areaColor={CHART_COLORS.timeOfDay.area}
            />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <h3 style={{ textAlign: "center", marginBottom: "1rem" }}>
              Day of Week
            </h3>
            <BarChart
              data={dayOfWeekData}
              width={chartWidth}
              height={chartHeight}
              xLabel="Day"
              yLabel="Minutes"
              barColor={CHART_COLORS.dayOfWeek.bar}
            />
          </div>
        </Grid>
      </Container>
    </PageContainer>
  );
}
