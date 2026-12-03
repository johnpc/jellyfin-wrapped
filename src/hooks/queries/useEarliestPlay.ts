import { useQuery } from "@tanstack/react-query";
import { getEarliestPlayDate } from "@/lib/queries";
import { useSession } from "@/features/session/useSession";

/** The day of the first recorded play. Not tied to a timeframe, so one entry serves them all. */
export function useEarliestPlay(): Date | null {
  const { session } = useSession();
  const { data } = useQuery({
    queryKey: ["earliestPlay"],
    queryFn: getEarliestPlayDate,
    enabled: session.status === "signedIn",
    retry: false,
  });
  return data ?? null;
}
