import { useAudio } from "@/hooks/queries/useAudio";
import type { CardProps } from "../types";
import { plural } from "../format";
import { ItemListLayout } from "../layouts/ItemListLayout";

export function AudioCard({ bg }: CardProps) {
  const { data } = useAudio();
  const items = (data ?? []).map((a) => a.item);
  if (!items.length) return null;
  return (
    <ItemListLayout
      bg={bg}
      title={`You Listened to ${plural(items.length, "Song", "Songs")}`}
      subtitle="Your music listening history"
      items={items}
      square
    />
  );
}
