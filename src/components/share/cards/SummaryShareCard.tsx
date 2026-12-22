import { SummaryCard } from "@/components/pages/SummaryPage/SummaryCard";
import { useSummary } from "@/components/pages/SummaryPage/useSummary";

// The card on the Summary page, with the square corners of an image.
export function SummaryShareCard() {
  const { view, summary } = useSummary();
  if (view.kind !== "ready") return null;
  return <SummaryCard {...summary} radius={0} />;
}
