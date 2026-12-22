import { SummaryCard } from "@/components/pages/SummaryPage/SummaryCard";
import { useSummary } from "@/components/pages/SummaryPage/useSummary";
import { CARD_W } from "@/lib/share-constants";

// The card on the Summary page, with the square corners of an image.
export function SummaryShareCard() {
  const { view, summary } = useSummary();
  if (view.kind !== "ready") return null;
  // On the page the card is as wide as its column; here it needs a width of its own, or it
  // shrinks to its text.
  return (
    <div style={{ width: CARD_W }}>
      <SummaryCard {...summary} radius={0} />
    </div>
  );
}
