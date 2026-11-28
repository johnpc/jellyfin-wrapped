import { Avatar } from "@radix-ui/themes";
import { SimpleItemDto } from "@/lib/queries";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";

export function ContentImage({ item }: { item: SimpleItemDto }) {
  const imageUrl = useItemImageUrl(item.imageId ?? item.id);

  return (
    <Avatar
      size="8"
      src={imageUrl}
      fallback={item.name?.[0] || "?"}
      style={{
        aspectRatio: "2/3",
        width: "30%",
        height: "100%",
      }}
    />
  );
}
