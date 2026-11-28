import {
  createElement,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { renderElement } from "@/lib/share";
import { renderPage } from "@/lib/share-page";
import { SHARE_CARDS } from "@/components/share/registry";

export type PageShareCapture = {
  /** The card to keep off screen while it is captured, or null. */
  card: ReactNode;
  cardRef: RefObject<HTMLDivElement | null>;
  pageRef: RefObject<HTMLDivElement | null>;
  boxRef: RefObject<HTMLDivElement | null>;
  capture: () => Promise<Blob>;
};

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * One screen-shaped image per page: an element the page names (`shareRef`), the page's own
 * card, its registered card (built only when Share is tapped), or else the page itself.
 */
export function usePageShareCapture(options: {
  pathname: string;
  backgroundColor: string;
  shareRef?: RefObject<HTMLElement | null>;
  shareCard?: ReactNode;
}): PageShareCapture {
  const { pathname, backgroundColor, shareRef, shareCard } = options;
  const pageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [building, setBuilding] = useState(false);
  const Registered = SHARE_CARDS[pathname];
  const card =
    shareCard ??
    (building && Registered
      ? createElement(Registered, { bg: backgroundColor })
      : null);

  const capture = async (): Promise<Blob> => {
    if (shareRef?.current)
      return renderElement(shareRef.current, { flat: true });
    const lazy = !shareCard && !!Registered;
    if (lazy) {
      flushSync(() => setBuilding(true));
      await nextFrame();
    }
    try {
      const holder = cardRef.current;
      // A card with no data renders nothing; fall back to the page.
      if (holder?.firstElementChild) {
        // Tagged only while it is the capture, so tests see exactly one source per share.
        holder.dataset.shareCapture = "card";
        try {
          return await renderElement(holder);
        } finally {
          delete holder.dataset.shareCapture;
        }
      }
      const box = boxRef.current;
      return await renderPage(
        pageRef.current ?? document.body,
        box ? getComputedStyle(box).backgroundColor : "#4D2DFF"
      );
    } finally {
      if (lazy) setBuilding(false);
    }
  };

  return { card, cardRef, pageRef, boxRef, capture };
}
