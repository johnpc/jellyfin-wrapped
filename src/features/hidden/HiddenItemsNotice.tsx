import { Button, Text } from "@radix-ui/themes";
import { useHiddenItems } from "./useHiddenItems";

/** "N hidden · Show all" under a page that lets the user hide items. */
export function HiddenItemsNotice({
  items,
}: {
  items: readonly { id?: string | null }[] | undefined;
}) {
  const { hidden, unhideAll } = useHiddenItems();
  const count = (items ?? []).filter(
    (item) => item.id && hidden.has(item.id)
  ).length;
  if (count === 0) return null;
  return (
    <Text as="p" size="2" align="center" style={{ color: "var(--gray-11)" }}>
      {count} hidden{" "}
      <Button
        variant="ghost"
        size="1"
        onClick={unhideAll}
        data-testid="unhide-all"
      >
        Show all
      </Button>
    </Text>
  );
}
