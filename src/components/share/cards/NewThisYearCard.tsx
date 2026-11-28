import { useNewThisYear } from "@/hooks/queries/useNewThisYear";
import { useHiddenItems } from "@/features/hidden/useHiddenItems";
import type { CardProps } from "../types";
import { ShareShell } from "../parts/ShareShell";
import { PosterGrid } from "../parts/PosterGrid";
import { summarizeNewThisYear } from "../data/newThisYear";

export function NewThisYearCard({ bg }: CardProps) {
  const { visible } = useHiddenItems();
  const { data } = useNewThisYear();
  const { items, subtitle } = summarizeNewThisYear(data ?? [], visible);
  if (!items.length) return null;
  return (
    <ShareShell bg={bg} center title="New This Year" subtitle={subtitle}>
      <PosterGrid items={items} />
    </ShareShell>
  );
}
