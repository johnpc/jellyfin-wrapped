import { describe, expect, it } from "vitest";
import { pageColor } from "./page-colors";

describe("page colours", () => {
  it("belong to a page whatever the case of its address", () => {
    expect(pageColor("/shows")).toBe("var(--yellow-8)");
    expect(pageColor("/SHOWS")).toBe("var(--yellow-8)");
  });

  it("fall back to purple outside the story", () => {
    expect(pageColor("/loading")).toBe("var(--purple-8)");
  });
});
