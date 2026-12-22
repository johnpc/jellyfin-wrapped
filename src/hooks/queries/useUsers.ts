import { useQuery } from "@tanstack/react-query";
import { getUsers } from "@/lib/queries/users";
import { useMe } from "./useMe";

/** The server's users, for an administrator to look at. Nobody else asks. */
export function useUsers() {
  const { data: me } = useMe();
  return useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
    enabled: me?.isAdmin === true,
    staleTime: Infinity,
    retry: false,
  });
}
