// The two SQL statements the Jellyfin Wrapped backend sends to the Playback Reporting plugin.
// Anything else is refused with a 400, so a frontend wired to the fake in "direct mode"
// (admin key in the browser) fails loudly instead of silently showing nothing.
import { COLUMNS, SCHEMA, rowsFor } from "./plays.mjs";

const SCHEMA_QUERY =
  /^\s*SELECT\s+name,\s*type\s+FROM\s+pragma_table_info\('PlaybackActivity'\)\s*;?\s*$/i;
const USER_ROWS_QUERY =
  /^\s*SELECT\s+ROWID\s+AS\s+__rowid,\s*\*\s+FROM\s+PlaybackActivity\s+WHERE\s+UserId\s*=\s*'([0-9a-f]{32})'\s+ORDER\s+BY\s+ROWID\s*;?\s*$/i;

export const UNSUPPORTED_MESSAGE =
  "fake-jellyfin: only the backend's bulk queries are supported";

/**
 * Answer a submit_custom_query request body.
 * @param {unknown} body parsed JSON body ({CustomQueryString, ReplaceUserId})
 * @returns {{status: number, body: {colums: string[], results: string[][], message: string}}}
 */
export function runCustomQuery(body) {
  const query =
    typeof body === "object" && body !== null
      ? body.CustomQueryString
      : undefined;
  if (typeof query !== "string") {
    return {
      status: 400,
      body: {
        colums: [],
        results: [],
        message: "fake-jellyfin: CustomQueryString missing",
      },
    };
  }

  if (SCHEMA_QUERY.test(query)) {
    return {
      status: 200,
      body: {
        colums: ["name", "type"],
        results: SCHEMA.map((r) => [...r]),
        message: "",
      },
    };
  }

  const match = USER_ROWS_QUERY.exec(query);
  if (match) {
    const rows = rowsFor(match[1].toLowerCase());
    // Like the real plugin: no column names at all when there are no rows.
    if (rows.length === 0)
      return { status: 200, body: { colums: [], results: [], message: "" } };
    return {
      status: 200,
      body: {
        colums: ["__rowid", ...COLUMNS],
        results: rows.map((r) => [...r]),
        message: "",
      },
    };
  }

  return {
    status: 400,
    body: { colums: [], results: [], message: UNSUPPORTED_MESSAGE },
  };
}
