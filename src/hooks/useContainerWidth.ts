import { useEffect, useState } from "react";

const DEFAULT_WIDTH = 600;

/**
 * Measures the rendered width of an element. Returns a callback ref to attach
 * to the element and the latest width (falls back to a sensible default until
 * the element has been laid out). Reads happen in a ResizeObserver callback,
 * never during render, so the value stays in sync with layout changes.
 */
export function useContainerWidth(
  fallback = DEFAULT_WIDTH
): [(node: HTMLDivElement | null) => void, number] {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    if (!node || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const measured = entries[0]?.contentRect.width;
      if (measured) setWidth(Math.round(measured));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return [setNode, width];
}
