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
  const today = new Date(2026, 2, 11, 12); // Wednesday 11 March 2026
  const yearAgo = new Date(2025, 2, 11);
  // The level of each day on the card, by date.
  const levels = (stats: ReturnType<typeof calendarStats>) =>
    Object.fromEntries(
      (stats?.cells ?? []).map((cell) => Object.values(cell))
    ) as Record<string, number | null>;

  it("is null when nothing was watched", () => {
    expect(calendarStats([day("2026-03-01", 0)], yearAgo, today)).toBeNull();
  });

  it("shows the last 26 weeks of a longer timeframe and summarises all of it", () => {
    const stats = calendarStats(
      [
        day("2025-04-01", 5),
        day("2026-03-09", 10),
        day("2026-03-10", 50),
        day("2026-03-01", 20),
      ],
      yearAgo,
      today
    );
    expect(stats?.cells).toHaveLength(CALENDAR_WEEKS * 7);
    expect(stats?.clipped).toBe(true);
    expect(levels(stats)["2026-03-08"]).toBe(0);
    expect(levels(stats)["2026-03-12"]).toBeNull();
    expect(stats?.activeDays).toBe(4);
    expect(stats?.longestStreak).toBe(2);
    expect(stats?.busiestDay).toBe("2026-03-10");
  });

  it("covers just the weeks of a short timeframe, blank outside it", () => {
    // February 2026 is exactly four Sunday-to-Saturday weeks; start a few days in.
    const stats = calendarStats(
      [day("2026-02-10", 3)],
      new Date(2026, 1, 4),
      new Date(2026, 1, 26, 23)
    );
    expect(stats?.cells).toHaveLength(4 * 7);
    expect(stats?.clipped).toBe(false);
    expect(levels(stats)["2026-02-03"]).toBeNull();
    expect(levels(stats)["2026-02-04"]).toBe(0);
    expect(levels(stats)["2026-02-26"]).toBe(0);
    expect(levels(stats)["2026-02-27"]).toBeNull();
    expect(stats?.months).toEqual([{ col: 0, text: "Feb" }]);
  });
});
