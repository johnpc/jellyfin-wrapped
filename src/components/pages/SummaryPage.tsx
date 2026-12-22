import { Box, Container, VisuallyHidden } from "@radix-ui/themes";
import PageContainer from "@/components/PageContainer";
import {
  DownloadAllButtons,
  DownloadAllDialog,
} from "@/components/DownloadAllButton";
import { useShareAll } from "@/hooks/useShareAll";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import { SummaryCard } from "./SummaryPage/SummaryCard";
import { useSummary } from "./SummaryPage/useSummary";

export default function SummaryPage() {
  const { view, retry, summary } = useSummary();
  // Owned here, outside the page's own states: drawing goes on while the page reloads.
  const shareAll = useShareAll();
  const dialog = <DownloadAllDialog shareAll={shareAll} />;
  if (view.kind === "loading")
    return (
      <>
        <LoadingSpinner />
        {dialog}
      </>
    );
  if (view.kind === "error")
    return (
      <>
        <ErrorState error={view.error} onRetry={retry} />
        {dialog}
      </>
    );

  return (
    <PageContainer showTimeframe={false}>
      <Container size="1" p="4">
        <VisuallyHidden asChild>
          <h1>Your summary: {summary.timeframe.name}</h1>
        </VisuallyHidden>
        <SummaryCard {...summary} />
        <Box mt="4" pb="6">
          <DownloadAllButtons shareAll={shareAll} />
        </Box>
      </Container>
      {dialog}
    </PageContainer>
  );
}
