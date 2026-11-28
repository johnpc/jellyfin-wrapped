import { ReactNode } from "react";
import { Box, Button, Flex } from "@radix-ui/themes";
import { useLocation, useNavigate } from "react-router-dom";
import { styled } from "@stitches/react";
import { storyPosition } from "@/state/story";
import { useStoryKeyboard } from "@/hooks/useStoryKeyboard";

interface PageContainerProps {
  children: ReactNode;
  backgroundColor?: string;
}

/**
 * Page chrome. Previous/Next come from the page's place in the story, so every
 * page, the side nav and the arrow keys agree on the order.
 */
const PageContainer = ({
  children,
  backgroundColor = "var(--purple-8)",
}: PageContainerProps) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const position = storyPosition(pathname);
  const previous = position.kind === "inside" ? position.previous : undefined;
  const next = position.kind === "inside" ? position.next : undefined;
  useStoryKeyboard(previous, next);

  return (
    <Box
      style={{
        backgroundColor,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ flex: 1, paddingBottom: "5rem" }}>{children}</div>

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
