import { describe, expect, it } from "vitest";
import { hours, plural } from "./format";

describe("plural", () => {
  it("uses the singular for exactly one", () => {
    expect(plural(1, "song", "songs")).toBe("1 song");
  });
  it("uses the plural otherwise, with thousands separators", () => {
    expect(plural(0, "song", "songs")).toBe("0 songs");
    expect(plural(1204, "song", "songs")).toBe("1,204 songs");
  });
});

describe("hours", () => {
  it("rounds minutes to a tenth of an hour", () => {
    expect(hours(90)).toBe("1.5h");
    expect(hours(100)).toBe("1.7h");
    expect(hours(0)).toBe("0h");
  });
});
