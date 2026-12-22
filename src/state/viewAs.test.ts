import { describe, expect, it } from "vitest";
import { VIEW_OWN, viewAsReducer, viewedUserId } from "./viewAs";

const me = { id: "me", name: "john" };
const mia = { id: "mia-id", name: "mia" };

describe("view as", () => {
  it("looks at another user and comes back", () => {
    const other = viewAsReducer(VIEW_OWN, {
      type: "VIEW",
      user: mia,
      ownId: me.id,
    });
    expect(other).toEqual({ kind: "other", user: mia });
    expect(viewedUserId(other)).toBe("mia-id");
    expect(viewAsReducer(other, { type: "BACK" })).toBe(VIEW_OWN);
    expect(viewedUserId(VIEW_OWN)).toBeUndefined();
  });

  it("treats a look at your own account as your own view", () => {
    const other = viewAsReducer(VIEW_OWN, {
      type: "VIEW",
      user: mia,
      ownId: me.id,
    });
    expect(viewAsReducer(other, { type: "VIEW", user: me, ownId: me.id })).toBe(
      VIEW_OWN
    );
  });

  it("keeps the same state when nothing changes", () => {
    expect(viewAsReducer(VIEW_OWN, { type: "BACK" })).toBe(VIEW_OWN);
    const other = viewAsReducer(VIEW_OWN, {
      type: "VIEW",
      user: mia,
      ownId: me.id,
    });
    expect(
      viewAsReducer(other, { type: "VIEW", user: mia, ownId: me.id })
    ).toBe(other);
  });
});
