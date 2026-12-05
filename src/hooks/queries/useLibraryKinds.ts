import { useQuery } from "@tanstack/react-query";
import { getLibraryKinds } from "@/lib/queries";
import { useSession } from "@/features/session/useSession";

/**
 * The kinds of library the user can see. Not tied to a timeframe, so one entry serves them
 * all. When the libraries cannot be listed the data stays undefined and every page is offered.
 */
export function useLibraryKinds() {
  const { session } = useSession();
  return useQuery({
    queryKey: ["libraryKinds"],
    queryFn: getLibraryKinds,
    enabled: session.status === "signedIn",
    staleTime: Infinity,
    retry: false,
  });
}
