import { useLayoutEffect, type RefObject } from "react";

/**
 * Links the page's heading to a line that describes it (the timeframe), so a screen reader
 * announces the two together. The heading belongs to each page, so it is found in the page.
 */
export function useDescribedHeading(
  page: RefObject<HTMLElement | null>,
  descriptionId: string | undefined
): void {
  // After every render: a page's heading can appear once its data has loaded.
  useLayoutEffect(() => {
    const heading = page.current?.querySelector("h1");
    if (!heading || !descriptionId) return;
    heading.setAttribute("aria-describedby", descriptionId);
    return () => heading.removeAttribute("aria-describedby");
  });
}
