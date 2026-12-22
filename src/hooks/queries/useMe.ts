import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/lib/queries/users";
import { useSession } from "@/features/session/useSession";

/** The signed-in account, with whether it administers the server. */
export function useMe() {
  const { session } = useSession();
  return useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    enabled: session.status === "signedIn",
    staleTime: Infinity,
    retry: false,
  });
}
