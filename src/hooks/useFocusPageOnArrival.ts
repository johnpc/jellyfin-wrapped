import { useEffect, type RefObject } from "react";
import { useLocation } from "react-router-dom";

/**
 * When the user arrives on a page by moving within the app, and the page they
 * left took the focus with it, puts the focus on this page's content so the
 * next Tab starts here. A first load keeps the focus where it is, so the skip
 * link is the first thing Tab reaches. Focus the user placed is never taken.
 */
export function useFocusPageOnArrival(
  page: RefObject<HTMLElement | null>
): void {
  const { key } = useLocation();
  useEffect(() => {
    const arrivedByNavigation = key !== "default";
    const focusLost =
      !document.activeElement || document.activeElement === document.body;
    if (arrivedByNavigation && focusLost) {
      page.current?.focus({ preventScroll: true });
    }
  }, [key, page]);
}
