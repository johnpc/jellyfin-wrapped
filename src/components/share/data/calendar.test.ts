import { describe, expect, it } from "vitest";
import {
  activeDays,
  CALENDAR_WEEKS,
  calendarStats,
  levelOf,
  longestStreak,
  monthLabels,
} from "./calendar";

const day = (d: string, value: number) => ({ day: d, value });

describe("activeDays", () => {
  it("drops empty days and sorts oldest first", () => {
    expect(
      activeDays([
        day("2026-03-02", 1),
        day("2026-03-01", 0),
        day("2026-02-28", 4),
      ])
    ).toEqual([day("2026-02-28", 4), day("2026-03-02", 1)]);
  });
});

describe("levelOf", () => {
  it("buckets values by quartile, zero for none", () => {
    const level = levelOf([1, 2, 3, 4, 5, 6, 7, 8]);
    expect([0, 1, 3, 4, 5, 7, 8].map(level)).toEqual([0, 1, 1, 2, 2, 3, 4]);
  });
});

describe("longestStreak", () => {
  it("counts the longest run of consecutive days", () => {
    const days = [
      "2026-01-01",
      "2026-01-02",
      "2026-01-04",
      "2026-01-05",
      "2026-01-06",
    ];
    expect(longestStreak(days.map((d) => day(d, 1)))).toBe(3);
  });
  it("is one for a single day", () => {
    expect(longestStreak([day("2026-01-01", 1)])).toBe(1);
  });
});

describe("monthLabels", () => {
  it("labels the first column of each month", () => {
    const labels = monthLabels(new Date(2026, 0, 4), 9);
    expect(labels.map((m) => m.text)).toEqual(["Jan", "Feb", "Mar"]);
    expect(labels[0].col).toBe(0);
  });
  it("drops a first label that would collide with the next", () => {
    const labels = monthLabels(new Date(2026, 0, 25), 9);
    expect(labels[0]).toEqual({ col: 1, text: "Feb" });
  });
});

describe("calendarStats", () => {
  const now = new Date(2026, 2, 11, 12); // Wednesday 11 March 2026
  it("is null when nothing was watched", () => {
    expect(calendarStats([day("2026-03-01", 0)], now)).toBeNull();
  });
  it("lays out 26 weeks, leaves future days blank and summarises the year", () => {
    const stats = calendarStats(
      [day("2026-03-09", 10), day("2026-03-10", 50), day("2026-03-01", 20)],
      now
    );
    expect(stats?.cells).toHaveLength(CALENDAR_WEEKS * 7);
    const byKey = new Map(stats?.cells.map((c) => [c.key, c.level]));
    // With three days the busiest is in the top quartile index itself, so level 3.
    expect(byKey.get("2026-03-10")).toBe(3);
    expect(byKey.get("2026-03-08")).toBe(0);
    expect(byKey.get("2026-03-12")).toBeNull();
    expect(stats?.activeDays).toBe(3);
    expect(stats?.longestStreak).toBe(2);
    expect(stats?.busiestDay).toBe("2026-03-10");
  });
});
