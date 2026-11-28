import { describe, expect, it } from "vitest";
import { selectTimeframe, timeframeOptions } from "./timeframe";

const now = new Date(2026, 10, 27, 12); // 27 Nov 2026

describe("timeframe", () => {
  const options = timeframeOptions(now);

  it("defaults to the last 12 months", () => {
    expect(options[0]).toMatchObject({
      id: "last-12-months",
      description: "Nov 2025 - Nov 2026",
    });
    expect(options[0].startDate.getFullYear()).toBe(2025);
    expect(options[0].endDate).toEqual(now);
  });

  it("offers rolling windows, calendar months and three past years", () => {
    expect(options.map((o) => o.id)).toEqual([
      "last-12-months",
      "last-6-months",
      "last-3-months",
      "last-month",
      "current-month",
      "year-2025",
      "year-2024",
      "year-2023",
    ]);
    const lastMonth = selectTimeframe(options, "last-month");
    expect(lastMonth.startDate).toEqual(new Date(2026, 9, 1));
    expect(lastMonth.endDate.getMonth()).toBe(9);
    expect(lastMonth.description).toBe("October 2026");
    const year = selectTimeframe(options, "year-2024");
    expect(year.startDate).toEqual(new Date(2024, 0, 1));
    expect(year.endDate.getFullYear()).toBe(2024);
    expect(year.description).toBe("Full Year 2024");
  });

  it("falls back to the default for unknown or missing ids", () => {
    expect(selectTimeframe(options, "year-1999")).toBe(options[0]);
    expect(selectTimeframe(options, null)).toBe(options[0]);
    expect(selectTimeframe(options, undefined)).toBe(options[0]);
    expect(selectTimeframe(options, "current-month").id).toBe("current-month");
  });
});
