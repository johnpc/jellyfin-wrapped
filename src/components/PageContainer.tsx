import { useId, type ReactNode, type RefObject } from "react";
import { ShareButton } from "@/components/ShareButton";
import { OFFSCREEN } from "@/lib/share-constants";
import { usePageShareCapture } from "@/hooks/usePageShareCapture";
import { Box, Button, Flex } from "@radix-ui/themes";
import { useLocation, useNavigate } from "react-router-dom";
import { styled } from "@stitches/react";
import { storyPosition } from "@/state/story";
import { useLibraryKinds } from "@/hooks/queries/useLibraryKinds";
import { useStoryKeyboard } from "@/hooks/useStoryKeyboard";
import { useTimeframe } from "@/features/timeframe/useTimeframe";
import { formatTimeframeLabel } from "@/lib/timeframe";
import { tint, useHighContrast } from "@/lib/contrast";
import { useDescribedHeading } from "@/hooks/useDescribedHeading";
import { useFocusPageOnArrival } from "@/hooks/useFocusPageOnArrival";

interface PageContainerProps {
  children: ReactNode;
  backgroundColor?: string;
  // Element to capture when sharing. Defaults to the page content.
  shareRef?: RefObject<HTMLElement | null>;
  // A compact card to share instead of the page. Rendered off screen at 360x640.
  shareCard?: ReactNode;
  // False on pages with nothing to share.
  shareable?: boolean;
  // Show the selected timeframe, with its dates, at the top of the page. A page that already
  // shows it in its own card turns this off.
  showTimeframe?: boolean;
}

// Room for the floating menu button (20px from the top, 40px tall).
const MENU_CLEARANCE = "3.5rem";

/**
 * Page chrome. Previous/Next come from the page's place in the story, so every
 * page, the side nav and the arrow keys agree on the order.
 */
const PageContainer = ({
  children,
  backgroundColor = "var(--purple-8)",
  shareRef,
  shareCard,
  shareable = true,
  showTimeframe = true,
}: PageContainerProps) => {
  const { selected } = useTimeframe();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data: kinds } = useLibraryKinds();
  const position = storyPosition(pathname, kinds);
  const previous = position.kind === "inside" ? position.previous : undefined;
  const next = position.kind === "inside" ? position.next : undefined;
  useStoryKeyboard(previous, next);
  const { card, cardRef, pageRef, boxRef, capture } = usePageShareCapture({
    pathname,
    backgroundColor,
    shareRef,
    shareCard,
  });
  const high = useHighContrast();
  const labelId = useId();
  useDescribedHeading(pageRef, showTimeframe ? labelId : undefined);
  useFocusPageOnArrival(pageRef);

  return (
    <Box
      ref={boxRef}
      style={{
        backgroundColor: tint(backgroundColor, high),
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <main
        ref={pageRef}
        id="main"
        tabIndex={-1}
        style={{
          flex: 1,
          paddingTop: position.kind === "inside" ? MENU_CLEARANCE : undefined,
          paddingBottom: "5rem",
        }}
      >
        {showTimeframe && (
          <p
            id={labelId}
            data-testid="timeframe-label"
            style={{
              margin: 0,
              padding: "0.5rem 1rem 0",
              textAlign: "center",
              fontSize: "0.9375rem",
            }}
          >
            {formatTimeframeLabel(selected)}
          </p>
        )}
        {children}
      </main>
      {card && (
        <div aria-hidden style={OFFSCREEN}>
          <div ref={cardRef}>{card}</div>
        </div>
      )}

      {position.kind === "inside" && (
        <NavButtonContainer data-testid="story-nav">
          <Flex gap="2" style={{ width: "100%" }}>
            {previous && (
              <Button
                size={"4"}
                color="gray"
                style={{ flex: 1 }}
                onClick={() => void navigate(previous)}
              >
                Previous
              </Button>
            )}
            {shareable && <ShareButton capture={capture} />}
            <Button
              size={"4"}
              style={{ flex: 1 }}
              onClick={() => void navigate(position.next)}
            >
              {position.isLast ? "Start Over" : "Next"}
            </Button>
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
