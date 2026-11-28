import type { SimpleItemDto } from "@/lib/queries";
import { useItemImageUrl } from "@/hooks/useItemImageUrl";

type ThumbProps = {
  item?: SimpleItemDto;
  w: number;
  h: number;
  radius?: number;
};

// A poster or cover. Plain <img>, so the capture does not depend on Radix Avatar or lazy loading.
export function Thumb({ item, w, h, radius = 6 }: ThumbProps) {
  const src = useItemImageUrl(item?.imageId ?? item?.id);
  const box = {
    width: w,
    height: h,
    borderRadius: radius,
    flexShrink: 0,
  } as const;
  return src ? (
    <img
      src={src}
      alt=""
      style={{ ...box, display: "block", objectFit: "cover" }}
    />
  ) : (
    <div style={{ ...box, background: "rgba(255,255,255,0.18)" }} />
  );
}
