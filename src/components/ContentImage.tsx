import { Poster } from "@/components/Poster";
import { SimpleItemDto } from "@/lib/queries";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";

export function ContentImage({ item }: { item: SimpleItemDto }) {
  const imageUrl = useItemImageUrl(item.imageId ?? item.id);

  return (
    <Poster
      src={imageUrl}
      name={item.name}
      style={{
        aspectRatio: "2/3",
        width: "30%",
        height: "100%",
      }}
    />
  );
}
