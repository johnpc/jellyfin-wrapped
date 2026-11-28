import type { SimpleItemDto } from "@/lib/queries";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";

// Plain <img>, not Radix Avatar or the lazy-loaded poster, so the card is complete when captured.
export function SummaryPoster({
  item,
  label,
}: {
  item?: SimpleItemDto;
  label: string;
}) {
  const src = useItemImageUrl(item?.imageId ?? item?.id);
  if (!item) return <div style={{ flex: 1 }} />;
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div
        style={{
          fontSize: 12,
          letterSpacing: 1,
          textTransform: "uppercase",
          opacity: 0.8,
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      {src ? (
        <img
          src={src}
          alt={item.name ?? label}
          style={{
            display: "block",
            width: "100%",
            aspectRatio: "2/3",
            objectFit: "cover",
            borderRadius: 12,
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            aspectRatio: "2/3",
            borderRadius: 12,
            background: "rgba(255,255,255,0.15)",
          }}
        />
      )}
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          marginTop: 8,
          lineHeight: 1.25,
        }}
      >
        {item.name}
      </div>
    </div>
  );
}
