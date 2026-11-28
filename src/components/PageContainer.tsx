import { ReactNode, RefObject, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ShareButton } from "@/components/ShareButton";
import { renderElement, renderPage } from "@/lib/share";
import { SHARE_CARDS } from "@/components/share/registry";
import { Box, Button, Flex } from "@radix-ui/themes";
import { useNavigate, useLocation } from "react-router-dom";
import { styled } from "@stitches/react";

interface PageContainerProps {
  children: ReactNode;
  backgroundColor?: string;
  nextPage?: string;
  previousPage?: string;
  // Element to capture when sharing. Defaults to the page content.
  shareRef?: RefObject<HTMLElement | null>;
  // A compact card to share instead of the page. Rendered off screen at 360x640.
  shareCard?: ReactNode;
  // False on pages with nothing to share.
  shareable?: boolean;
}

const PageContainer = ({
  children,
  backgroundColor = "var(--purple-8)",
  nextPage,
  previousPage,
  shareRef,
  shareCard,
  shareable = true,
}: PageContainerProps) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // One screen-shaped image per page: the page's own card, its registered card (built only when
  // Share is tapped), or else the page itself.
  const [building, setBuilding] = useState(false);
  const Registered = SHARE_CARDS[pathname];
  const card =
    shareCard ??
    (building && Registered ? <Registered bg={backgroundColor} /> : null);
  const capture = async () => {
    if (shareRef?.current)
      return renderElement(shareRef.current, { flat: true });
    const lazy = !shareCard && !!Registered;
    if (lazy) {
      flushSync(() => setBuilding(true));
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve())
      );
    }
    try {
      // A card with no data renders nothing; fall back to the page.
      if (cardRef.current?.firstElementChild)
        return await renderElement(cardRef.current);
      const box = boxRef.current;
      return await renderPage(
        pageRef.current ?? document.body,
        box ? getComputedStyle(box).backgroundColor : "#4D2DFF"
      );
    } finally {
      if (lazy) setBuilding(false);
    }
  };

  return (
    <Box
      ref={boxRef}
      style={{
        backgroundColor,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div ref={pageRef} style={{ flex: 1, paddingBottom: "5rem" }}>
        {children}
      </div>
      {card && (
        <div
          aria-hidden
          style={{
            position: "fixed",
            left: -10000,
            top: 0,
            pointerEvents: "none",
          }}
        >
          <div ref={cardRef}>{card}</div>
        </div>
      )}

      {(nextPage || previousPage) && (
        <NavButtonContainer>
          <Flex gap="2" style={{ width: "100%" }}>
            {previousPage && (
              <Button
                size={"4"}
                color="gray"
                style={{ flex: 1 }}
                onClick={() => {
                  void navigate(previousPage);
                }}
              >
                Previous
              </Button>
            )}
            {shareable && <ShareButton capture={capture} />}
            {nextPage && (
              <Button
                size={"4"}
                style={{ flex: 1 }}
                onClick={() => {
                  void navigate(nextPage);
                }}
              >
                Next
              </Button>
            )}
          </Flex>
        </NavButtonContainer>
      )}
    </Box>
  );
};

const NavButtonContainer = styled("div", {
  position: "fixed",
  bottom: 0,
  left: 0,
  right: 0,
  zIndex: 10,
  padding: "0 1rem 1rem 1rem",
});

export default PageContainer;
