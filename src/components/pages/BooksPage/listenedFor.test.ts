import { describe, expect, it } from "vitest";
import { listenedFor } from "./listenedFor";

describe("listenedFor", () => {
  it("leaves out zero parts", () => {
    expect(listenedFor(7 * 3600 + 30 * 60)).toBe("7 hours 30 minutes");
    expect(listenedFor(2 * 3600)).toBe("2 hours");
    expect(listenedFor(45 * 60)).toBe("45 minutes");
    expect(listenedFor(3600 + 60)).toBe("1 hour 1 minute");
    expect(listenedFor(20)).toBe("0 minutes");
  });
});
