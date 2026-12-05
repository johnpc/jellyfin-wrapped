import { describe, expect, it } from "vitest";
import { cardGradient, initialHighContrast, tint } from "./contrast";

describe("initialHighContrast", () => {
  it("uses the stored choice", () => {
    expect(initialHighContrast("1", false)).toBe(true);
    expect(initialHighContrast("0", true)).toBe(false);
  });
  it("follows the system's setting when nothing is stored", () => {
    expect(initialHighContrast(null, true)).toBe(true);
    expect(initialHighContrast(null, false)).toBe(false);
  });
  it("ignores anything it did not write", () => {
    expect(initialHighContrast("yes", true)).toBe(true);
    expect(initialHighContrast("yes", false)).toBe(false);
  });
});

describe("tint", () => {
  it("leaves a colour alone unless high contrast is on", () => {
    expect(tint("var(--yellow-8)", false)).toBe("var(--yellow-8)");
  });
  it("darkens it towards black in high contrast", () => {
    expect(tint("var(--yellow-8)", true)).toBe(
      "color-mix(in srgb, var(--yellow-8) 45%, black)"
    );
  });
});

describe("cardGradient", () => {
  it("is darker in high contrast", () => {
    expect(cardGradient(true)).not.toBe(cardGradient(false));
  });
});
