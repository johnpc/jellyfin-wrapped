import { describe, expect, it } from "vitest";
import type { UserDto } from "@jellyfin/sdk/lib/generated-client/models";
import { listUsers, toMe } from "./users";

const policy = (fields: Partial<UserDto["Policy"]>): UserDto["Policy"] =>
  ({
    AuthenticationProviderId: "",
    PasswordResetProviderId: "",
    ...fields,
  }) as UserDto["Policy"];

describe("users", () => {
  it("only calls a confirmed administrator one", () => {
    expect(
      toMe({ Id: "a", Name: "john", Policy: policy({ IsAdministrator: true }) })
        .isAdmin
    ).toBe(true);
    expect(
      toMe({
        Id: "a",
        Name: "john",
        Policy: policy({ IsAdministrator: false }),
      }).isAdmin
    ).toBe(false);
    expect(toMe({ Id: "a", Name: "john" }).isAdmin).toBe(false);
  });

  it("lists enabled users by name", () => {
    expect(
      listUsers([
        { Id: "m", Name: "mia" },
        { Id: "x", Name: "gone", Policy: policy({ IsDisabled: true }) },
        { Id: "c", Name: "Casey" },
        { Name: "no id" },
      ])
    ).toEqual([
      { id: "c", name: "Casey" },
      { id: "m", name: "mia" },
    ]);
  });
});
