import { Button, Flex, Text } from "@radix-ui/themes";
import { useNavigate } from "react-router-dom";
import { useViewAs } from "@/features/viewAs/useViewAs";

/** Says whose wrapped an administrator is looking at, with a way back to their own. */
export function ViewingBanner() {
  const navigate = useNavigate();
  const { state, back } = useViewAs();
  if (state.kind !== "other") return null;
  return (
    <Flex
      role="status"
      data-testid="viewing-as"
      align="center"
      justify="center"
      gap="3"
      px="3"
      py="2"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.45)", color: "white" }}
    >
      <Text size="2">
        Viewing <strong>{state.user.name}</strong>&rsquo;s wrapped
      </Text>
      <Button
        size="1"
        variant="solid"
        color="gray"
        highContrast
        onClick={() => {
          back();
          void navigate("/loading");
        }}
      >
        Back to mine
      </Button>
    </Flex>
  );
}
