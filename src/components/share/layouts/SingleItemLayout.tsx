import type { SimpleItemDto } from "@/lib/queries";
import type { CardProps } from "../types";
import { centered } from "../styles";
import { ShareShell } from "../parts/ShareShell";
import { Thumb } from "../parts/Thumb";

type SingleItemLayoutProps = CardProps & {
  title: string;
  subtitle: string;
  item: SimpleItemDto;
  lines: string[];
};

// One big poster with its name and a few lines under it (first watched, oldest movie / show).
export function SingleItemLayout({
  bg,
  title,
  subtitle,
  item,
  lines,
}: SingleItemLayoutProps) {
  return (
    <ShareShell bg={bg} title={title} subtitle={subtitle}>
      <div style={centered}>
        <Thumb item={item} w={170} h={255} radius={12} />
        <div style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.2 }}>
          {item.name}
        </div>
        {lines.map((l) => (
          <div key={l} style={{ fontSize: 13, opacity: 0.92 }}>
            {l}
          </div>
        ))}
      </div>
    </ShareShell>
  );
}
