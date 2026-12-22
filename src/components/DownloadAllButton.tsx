import { createElement } from "react";
import { Button, Dialog, Flex, Progress } from "@radix-ui/themes";
import { Download } from "lucide-react";
import { SHARE_CARDS } from "@/components/share/registry";
import { useShareAll } from "@/hooks/useShareAll";
import { pageColor } from "@/lib/page-colors";
import { canShareFile, saveFile, shareFile } from "@/lib/share";
import { OFFSCREEN } from "@/lib/share-constants";
import { pageBeingDrawn, type ShareAllState } from "@/state/shareAll";

function message(state: ShareAllState): string {
  switch (state.phase) {
    case "idle":
      return "";
    case "drawing":
      return `Drawing page ${Math.min(state.done + 1, state.pages.length)} of ${state.pages.length}…`;
    case "ready":
      return (
        `${state.count} ${state.count === 1 ? "image" : "images"} saved in ${state.zip.name}.` +
        (state.incomplete
          ? " Some data could not be loaded, so pages may be missing."
          : "")
      );
    case "failed":
      return "Could not create the images.";
  }
}

/** Saves the share image of every page in one zip. */
export function DownloadAllButton() {
  const { state, boardRef, start, close } = useShareAll();
  const path = pageBeingDrawn(state);

  return (
    <>
      {/* Fixed colours: high contrast turns the page's grays white, a gray button's fill too. */}
      <Button
        size="3"
        style={{ backgroundColor: "#1c2024", color: "#fff" }}
        onClick={start}
      >
        <Download size={18} aria-hidden />
        Download all images
      </Button>
      {path && (
        <div aria-hidden style={OFFSCREEN}>
          <div ref={boardRef}>
            {createElement(SHARE_CARDS[path], {
              key: path,
              bg: pageColor(path),
            })}
          </div>
        </div>
      )}
      <Dialog.Root
        open={state.phase !== "idle"}
        onOpenChange={(open) => !open && close()}
      >
        <Dialog.Content maxWidth="420px">
          <Dialog.Title>Download all images</Dialog.Title>
          <Dialog.Description size="2" mb="3" aria-live="polite">
            {message(state)}
          </Dialog.Description>
          {state.phase === "drawing" && (
            <Progress
              value={state.done}
              max={state.pages.length}
              aria-label="Pages drawn"
            />
          )}
          <Flex gap="3" mt="4" justify="end">
            <Button variant="soft" color="gray" onClick={close}>
              {state.phase === "drawing" ? "Cancel" : "Close"}
            </Button>
            {state.phase === "ready" && (
              <Button variant="soft" onClick={() => saveFile(state.zip)}>
                Download again
              </Button>
            )}
            {state.phase === "ready" && canShareFile(state.zip) && (
              <Button
                color="green"
                onClick={() =>
                  void shareFile(state.zip).catch(() => saveFile(state.zip))
                }
              >
                Share
              </Button>
            )}
            {state.phase === "failed" && (
              <Button onClick={start}>Try again</Button>
            )}
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
