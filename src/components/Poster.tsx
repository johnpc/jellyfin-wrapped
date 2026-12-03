import { useState, type CSSProperties } from "react";
import { Avatar } from "@radix-ui/themes";

// A plain <img> so that the browser can hold it back until it is nearly in view. Radix
// Avatar cannot: it downloads its image before putting anything on the page.
export function Poster({
  src,
  name,
  style,
}: {
  src?: string;
  name?: string | null;
  style?: CSSProperties;
}) {
  const [failed, setFailed] = useState<string>();

  if (!src || failed === src)
    return <Avatar size="8" fallback={name?.[0] || "?"} style={style} />;

  return (
    <span
      style={{
        display: "inline-flex",
        verticalAlign: "middle", // no gap for text descenders underneath
        flexShrink: 0,
        overflow: "hidden",
        borderRadius: "max(var(--radius-6), var(--radius-full))",
        backgroundColor: "var(--accent-a3)", // shows until the image arrives
        ...style,
      }}
    >
      <img
        src={src}
        alt="" // the name is written next to it
        loading="lazy"
        decoding="async"
        onError={() => setFailed(src)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </span>
  );
}
