import {
  createElement,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { captureCard } from "@/lib/share";
import { renderPage } from "@/lib/share-page";
import { SHARE_CARDS } from "@/components/share/registry";
import { storyPath } from "@/state/story";

export type PageShareCapture = {
  /** The card to keep off screen while it is captured, or null. */
  card: ReactNode;
  cardRef: RefObject<HTMLDivElement | null>;
  pageRef: RefObject<HTMLElement | null>;
  boxRef: RefObject<HTMLDivElement | null>;
  capture: () => Promise<Blob>;
};

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * One screen-shaped image per page: its registered card (built only when Share is tapped),
 * or else the page itself.
 */
export function usePageShareCapture(options: {
  pathname: string;
  backgroundColor: string;
}): PageShareCapture {
  const { pathname, backgroundColor } = options;
  const pageRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [building, setBuilding] = useState(false);
  const path = storyPath(pathname);
  const card =
    building && path
      ? createElement(SHARE_CARDS[path], { bg: backgroundColor })
      : null;

  const capture = async (): Promise<Blob> => {
    flushSync(() => setBuilding(true));
    await nextFrame();
    try {
      // A card with no data renders nothing; fall back to the page.
      const image = cardRef.current && (await captureCard(cardRef.current));
      if (image) return image;
      const box = boxRef.current;
      return await renderPage(
        pageRef.current ?? document.body,
        box ? getComputedStyle(box).backgroundColor : "#4D2DFF"
      );
    } finally {
      setBuilding(false);
    }
  };

  return { card, cardRef, pageRef, boxRef, capture };
}
