import { Button, Dialog, Flex, Text } from "@radix-ui/themes";
import { Share2 } from "lucide-react";
import { canShareFile, saveFile, shareFile } from "@/lib/share";
import { useShareDialog } from "@/hooks/useShareDialog";

// The image is rendered first and shown in a preview; sharing happens on a second tap.
export function ShareButton({ capture }: { capture: () => Promise<Blob> }) {
  const { state, open, file, start, close } = useShareDialog(capture);
  const busy = state.phase === "rendering";
  const failed = state.phase === "failed";
  const shot = state.phase === "ready" ? state.image : null;

  return (
    <>
      <Button
        size="4"
        color="gray"
        highContrast
        aria-label="Share this page"
        aria-busy={busy}
        disabled={busy}
        onClick={start}
      >
        {busy ? "…" : <Share2 size={20} />}
      </Button>
      <Dialog.Root open={open} onOpenChange={(open) => !open && close()}>
        <Dialog.Content maxWidth="420px">
          <Dialog.Title>Share this page</Dialog.Title>
          <Dialog.Description size="2" mb="3">
            {failed
              ? "Could not create the image."
              : "Save it or send it to your apps."}
          </Dialog.Description>
          {shot && (
            <img
              src={shot.url}
              alt="Preview of the page as an image"
              style={{
                display: "block",
                margin: "0 auto",
                maxWidth: "100%",
                maxHeight: "60vh",
                objectFit: "contain",
                borderRadius: 8,
              }}
            />
          )}
          {failed && <Text size="2">Try again, or take a screenshot.</Text>}
          <Flex gap="3" mt="4" justify="end">
            <Button variant="soft" color="gray" onClick={close}>
              Close
            </Button>
            {file && (
              <Button variant="soft" onClick={() => saveFile(file)}>
                Save image
              </Button>
            )}
            {file && canShareFile(file) && (
              <Button
                color="green"
                onClick={() => void shareFile(file).catch(() => saveFile(file))}
              >
                Share
              </Button>
            )}
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
