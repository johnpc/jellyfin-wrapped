import { getUserApi } from "@jellyfin/sdk/lib/utils/api";
import type { UserDto } from "@jellyfin/sdk/lib/generated-client/models";
import type { ViewedUser } from "@/state/viewAs";
import { getAuthenticatedJellyfinApi } from "../jellyfin-api";

export type Me = ViewedUser & {
  /** Jellyfin said so outright; anything less shows no administrator features. */
  isAdmin: boolean;
};

export const toMe = (user: UserDto): Me => ({
  id: user.Id ?? "",
  name: user.Name ?? "",
  isAdmin: user.Policy?.IsAdministrator === true,
});

/** The signed-in account. Not about the user being looked at. */
export const getMe = async (): Promise<Me> => {
  const api = await getAuthenticatedJellyfinApi();
  const { data } = await getUserApi(api).getCurrentUser();
  return toMe(data);
};

/** Every enabled account on the server, by name. Jellyfin only answers administrators. */
export const listUsers = (users: UserDto[]): ViewedUser[] =>
  users
    .filter((user) => user.Id && user.Policy?.IsDisabled !== true)
    .map((user) => ({ id: user.Id ?? "", name: user.Name ?? "" }))
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
    );

export const getUsers = async (): Promise<ViewedUser[]> => {
  const api = await getAuthenticatedJellyfinApi();
  const { data } = await getUserApi(api).getUsers();
  return listUsers(data);
};
