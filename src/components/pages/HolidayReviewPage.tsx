import EmptyState from "../EmptyState";
import { useMemo } from "react";
import { Container, Grid } from "@radix-ui/themes";
import { motion } from "framer-motion";
import { Title } from "../ui/styled";
import { itemVariants } from "@/lib/styled-variants";
import { useWatchedOnDate } from "@/hooks/queries/useWatchedOnDate";
import { LoadingSpinner } from "../LoadingSpinner";
import { MovieCard } from "./MoviesReviewPage/MovieCard";
import { getHolidayDates } from "@/lib/holiday-helpers";
import { subDays } from "date-fns";
import PageContainer from "../PageContainer";
import { usePageViews, retryAll } from "@/hooks/usePageView";
import ErrorState from "../ErrorState";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";

export default function HolidayReviewPage() {
  const { visible, hide } = useHiddenItems();

  const dates = useMemo(() => {
    const today = new Date();
    const holidays = getHolidayDates(today);
    return {
      christmas: holidays.christmas,
      christmasEve: subDays(holidays.christmas, 1),
      halloween: holidays.halloween,
      valentines: holidays.valentines,
    };
  }, []);

  const christmas = useWatchedOnDate(dates.christmas);
  const christmasEve = useWatchedOnDate(dates.christmasEve);
  const halloween = useWatchedOnDate(dates.halloween);
  const valentines = useWatchedOnDate(dates.valentines);
  const queries = [christmas, christmasEve, halloween, valentines] as const;
  const view = usePageViews([...queries], (lists) =>
    lists.every((items) => visible(items).length === 0)
  );
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return (
      <ErrorState
        error={view.error}
        onRetry={retryAll(queries)}
        backgroundColor="var(--grass-8)"
      />
    );
  if (view.kind === "empty")
    return (
      <EmptyState
        title="No Holiday Viewing Data"
        backgroundColor="var(--grass-8)"
      />
    );
  const [christmasItems, christmasEveItems, halloweenItems, valentinesItems] =
    view.data.map((items) => visible(items));

  return (
    <PageContainer backgroundColor="var(--grass-8)">
      <Container size="4" p="4">
        <Grid gap="6">
          <div style={{ textAlign: "center" }}>
            <Title as={motion.h1} variants={itemVariants}>
              What You Watched on Holidays
            </Title>
            <p
              style={{
                fontSize: "1.125rem",
                color: "var(--gray-11)",
                marginTop: "0.5rem",
              }}
            >
              Your viewing activity during special occasions
            </p>
          </div>

          {christmasItems.length > 0 && (
            <>
              <Title as={motion.h2} variants={itemVariants}>
                Christmas
              </Title>
              <Grid
                columns={{ initial: "2", sm: "3", md: "4", lg: "5" }}
                gap="4"
              >
                {christmasItems.map((item: { id?: string }) => (
                  <MovieCard
                    key={item.id}
                    item={item}
                    onHide={() => hide(item.id ?? "")}
                  />
                ))}
              </Grid>
            </>
          )}

          {christmasEveItems.length > 0 && (
            <>
              <Title as={motion.h2} variants={itemVariants}>
                Christmas Eve
              </Title>
              <Grid
                columns={{ initial: "2", sm: "3", md: "4", lg: "5" }}
                gap="4"
              >
                {christmasEveItems.map((item: { id?: string }) => (
                  <MovieCard
                    key={item.id}
                    item={item}
                    onHide={() => hide(item.id ?? "")}
                  />
                ))}
              </Grid>
            </>
          )}

          {halloweenItems.length > 0 && (
            <>
              <Title as={motion.h2} variants={itemVariants}>
                Halloween
              </Title>
              <Grid
                columns={{ initial: "2", sm: "3", md: "4", lg: "5" }}
                gap="4"
              >
                {halloweenItems.map((item: { id?: string }) => (
                  <MovieCard
                    key={item.id}
                    item={item}
                    onHide={() => hide(item.id ?? "")}
                  />
                ))}
              </Grid>
            </>
          )}

          {valentinesItems.length > 0 && (
            <>
              <Title as={motion.h2} variants={itemVariants}>
                Valentine's Day
              </Title>
              <Grid
                columns={{ initial: "2", sm: "3", md: "4", lg: "5" }}
                gap="4"
              >
                {valentinesItems.map((item: { id?: string }) => (
                  <MovieCard
                    key={item.id}
                    item={item}
                    onHide={() => hide(item.id ?? "")}
                  />
                ))}
              </Grid>
            </>
          )}
        </Grid>
      </Container>
    </PageContainer>
  );
}
