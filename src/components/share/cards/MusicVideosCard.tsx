import { useMusicVideos } from "@/hooks/queries/useMusicVideos";
import type { CardProps } from "../types";
import { plural } from "../format";
import { ItemListLayout } from "../layouts/ItemListLayout";

export function MusicVideosCard({ bg }: CardProps) {
  const { data } = useMusicVideos();
  const items = data ?? [];
  if (!items.length) return null;
  return (
    <ItemListLayout
      bg={bg}
      title={`You Watched ${plural(items.length, "Music Video", "Music Videos")}`}
      subtitle="Your music video collection"
      items={items}
      square={false}
    />
  );
}
