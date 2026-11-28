import type { SimpleItemDto } from "@/lib/queries";
import type { CardProps } from "../types";
import { ellipsis, listRow } from "../styles";
import { ShareShell } from "../parts/ShareShell";
import { Thumb } from "../parts/Thumb";

type ItemListLayoutProps = CardProps & {
  title: string;
  subtitle: string;
  items: SimpleItemDto[];
  // Square covers (songs) fit more rows than portrait posters (music videos).
  square: boolean;
};

// A list of covers with names and artists (songs, music videos).
export function ItemListLayout({
  bg,
  title,
  subtitle,
  items,
  square,
}: ItemListLayoutProps) {
  const max = square ? 9 : 6;
  return (
    <ShareShell bg={bg} center title={title} subtitle={subtitle}>
      {items.slice(0, max).map((item) => (
        <div key={item.id} style={listRow(12, 8)}>
          <Thumb item={item} w={40} h={square ? 40 : 60} />
          <div style={{ minWidth: 0 }}>
            <div style={{ ...ellipsis, fontSize: 15, fontWeight: 600 }}>
              {item.name}
            </div>
            {item.artist || item.productionYear ? (
              <div style={{ ...ellipsis, fontSize: 12, opacity: 0.85 }}>
                {item.artist || item.productionYear}
              </div>
            ) : null}
          </div>
        </div>
      ))}
      {items.length > max && (
        <div style={{ fontSize: 13, opacity: 0.9 }}>
          and {(items.length - max).toLocaleString()} more
        </div>
      )}
    </ShareShell>
  );
}
