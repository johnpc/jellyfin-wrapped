import { useSession } from "@/features/session/useSession";
import { imageUrl } from "@/lib/queries/images";

/** Primary image URL for an item id on the signed-in server; undefined when signed out or no id. */
export function useItemImageUrl(
  id: string | null | undefined
): string | undefined {
  const { session } = useSession();
  if (session.status !== "signedIn" || !id) return undefined;
  return imageUrl(session.serverUrl, id);
}
