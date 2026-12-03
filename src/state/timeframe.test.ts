import { describe, expect, it } from "vitest";
import {
  historyStartsLate,
  resolveTimeframe,
  selectTimeframe,
  timeframeOptions,
} from "./timeframe";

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
      "all-time",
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

  describe("All Time", () => {
    const allTime = selectTimeframe(options, "all-time");

    it("is everything on record, ending now", () => {
      expect(allTime).toMatchObject({
        name: "All Time",
        description: "Everything on record",
        endDate: now,
      });
      expect(allTime.startDate.getFullYear()).toBeLessThan(2010);
    });

    it("starts at the first play once it is known", () => {
      const resolved = resolveTimeframe(allTime, new Date(2025, 11, 2, 18, 30));
      expect(resolved.startDate).toEqual(new Date(2025, 11, 2));
      expect(resolved.endDate).toEqual(now);
      expect(resolved.description).toBe("Since Dec 2025");
    });

    it("stays as it is while the first play is unknown", () => {
      expect(resolveTimeframe(allTime, null)).toBe(allTime);
    });

    it("leaves every other timeframe alone", () => {
      const year = selectTimeframe(options, "year-2024");
      expect(resolveTimeframe(year, new Date(2025, 11, 2))).toBe(year);
    });
  });

  describe("history starting late", () => {
    const last12 = selectTimeframe(options, "last-12-months"); // from 27 Nov 2025

    it("is true when the first play is over two weeks after the start", () => {
      expect(historyStartsLate(last12, new Date(2025, 11, 12))).toBe(true);
    });

    it("is false within two weeks, or with nothing known", () => {
      expect(historyStartsLate(last12, new Date(2025, 11, 11))).toBe(false);
      expect(historyStartsLate(last12, new Date(2024, 0, 1))).toBe(false);
      expect(historyStartsLate(last12, null)).toBe(false);
    });

    it("never applies to All Time, which starts at the first play", () => {
      const allTime = selectTimeframe(options, "all-time");
      expect(historyStartsLate(allTime, new Date(2025, 11, 12))).toBe(false);
    });
  });
});
