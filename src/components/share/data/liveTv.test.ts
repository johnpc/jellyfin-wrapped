import { describe, expect, it } from "vitest";
import { rankChannels } from "./liveTv";

describe("rankChannels", () => {
  it("sorts by time watched and totals it", () => {
    const { ranked, total } = rankChannels([
      { channelName: "A", duration: 10 },
      { channelName: "B", duration: 30 },
      { channelName: "C", duration: 20 },
    ]);
    expect(ranked.map((c) => c.channelName)).toEqual(["B", "C", "A"]);
    expect(total).toBe(60);
  });
  it("is empty for no channels", () => {
    expect(rankChannels([])).toEqual({ ranked: [], total: 0 });
  });
});
