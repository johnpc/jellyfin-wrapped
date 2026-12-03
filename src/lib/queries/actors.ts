import { listRankedPeople, type RankedPerson } from "./people";

// Jellyfin also credits directors, writers and producers under People.
const PERFORMING = new Set<string>(["Actor", "GuestStar"]);

export const listFavoriteActors = (): Promise<RankedPerson[]> =>
  listRankedPeople((person) => PERFORMING.has(person.Type ?? ""));
