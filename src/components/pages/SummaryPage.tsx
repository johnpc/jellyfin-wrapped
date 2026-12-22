import { Container, Flex, VisuallyHidden } from "@radix-ui/themes";
import PageContainer from "@/components/PageContainer";
import { DownloadAllButton } from "@/components/DownloadAllButton";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import ErrorState from "@/components/ErrorState";
import { SummaryCard } from "./SummaryPage/SummaryCard";
import { useSummary } from "./SummaryPage/useSummary";

export default function SummaryPage() {
  const { view, retry, summary } = useSummary();
  if (view.kind === "loading") return <LoadingSpinner />;
  if (view.kind === "error")
    return <ErrorState error={view.error} onRetry={retry} />;

  return (
    <PageContainer showTimeframe={false}>
      <Container size="1" p="4">
        <VisuallyHidden asChild>
          <h1>Your summary: {summary.timeframe.name}</h1>
        </VisuallyHidden>
        <SummaryCard {...summary} />
        <Flex justify="center" mt="4">
          <DownloadAllButton />
        </Flex>
      </Container>
    </PageContainer>
  );
}
