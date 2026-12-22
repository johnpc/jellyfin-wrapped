// @stateMachine('View as')
// Whose wrapped an administrator is looking at: their own, or another user's (#114).
//
//   own ──VIEW(user)──▶ other(user)     (VIEW of the admin's own account stays own)
//   other ──BACK──▶ own                 (also on sign-out)
//
// Only administrators can reach `other`: the server refuses other users' data to anyone else.

export type ViewedUser = { id: string; name: string };

export type ViewAsState = { kind: "own" } | { kind: "other"; user: ViewedUser };

export type ViewAsEvent =
  | { type: "VIEW"; user: ViewedUser; ownId: string | undefined }
  | { type: "BACK" };

export const VIEW_OWN: ViewAsState = { kind: "own" };

export function viewAsReducer(
  state: ViewAsState,
  event: ViewAsEvent
): ViewAsState {
  switch (event.type) {
    case "VIEW":
      if (event.user.id === event.ownId) return VIEW_OWN;
      return state.kind === "other" && state.user.id === event.user.id
        ? state
        : { kind: "other", user: event.user };
    case "BACK":
      return state.kind === "own" ? state : VIEW_OWN;
  }
}

/** The user id every query should be about, or undefined for the signed-in user's own. */
export const viewedUserId = (state: ViewAsState): string | undefined =>
  state.kind === "other" ? state.user.id : undefined;
