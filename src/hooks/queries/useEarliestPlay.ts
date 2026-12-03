import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/features/session/useSession";
import { earliestPlayQuery } from "./catalogQueries";

/** The day of the first recorded play, once known. */
export function useEarliestPlay(): Date | null {
  const { session } = useSession();
  const { data } = useQuery({
    ...earliestPlayQuery(),
    enabled: session.status === "signedIn",
  });
  return data ?? null;
}
