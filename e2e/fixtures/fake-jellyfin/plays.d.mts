// Types for the parts of plays.mjs that the e2e steps read.
/** Rows for one user: [ROWID, DateCreated, UserId, ItemId, ItemType, ...]. */
export function rowsFor(userId: string): string[][];
