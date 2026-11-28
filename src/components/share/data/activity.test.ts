import { describe, expect, it } from "vitest";
import {
  busiestHour,
  dailyChart,
  hourHeights,
  hourLabel,
  weekdayHeights,
} from "./activity";

describe("dailyChart", () => {
  const series = [
    { date: "2026-01-01", minutes: 0 },
    { date: "2026-01-02", minutes: 120 },
    { date: "2026-01-03", minutes: 60 },
  ];
  it("totals minutes and finds the peak day", () => {
    const chart = dailyChart(series, 100, 10);
    expect(chart.total).toBe(180);
    expect(chart.peak).toBe(120);
  });
  it("spreads points across the width, scaled to the peak", () => {
    expect(dailyChart(series, 100, 10).points).toEqual([
      "0,10",
      "50,0",
      "100,5",
    ]);
  });
  it("labels the first, middle and last day", () => {
    expect(dailyChart(series, 100, 10).ticks).toEqual([
      "Jan 1",
      "Jan 2",
      "Jan 3",
    ]);
  });
  it("puts a single day at the left edge and never divides by zero", () => {
    const chart = dailyChart([{ date: "2026-01-01", minutes: 0 }], 100, 10);
    expect(chart.points).toEqual(["0,10"]);
    expect(chart.peak).toBe(1);
  });
});

describe("hourHeights", () => {
  it("has a bar for every hour, the busiest at full height", () => {
    const h = hourHeights(
      [
        { hour: 20, minutes: 100 },
        { hour: 8, minutes: 50 },
      ],
      44
    );
    expect(h).toHaveLength(24);
    expect(h[20]).toBe(44);
    expect(h[8]).toBe(22);
    expect(h[0]).toBe(2);
  });
});

describe("weekdayHeights", () => {
  it("has a bar for every day, never under 3px", () => {
    const h = weekdayHeights([{ day: 6, minutes: 10 }], 38);
    expect(h).toEqual([3, 3, 3, 3, 3, 3, 38]);
  });
});

describe("busiestHour", () => {
  it("is the hour with the most minutes, the first on a tie", () => {
    expect(
      busiestHour([
        { hour: 9, minutes: 5 },
        { hour: 21, minutes: 30 },
        { hour: 22, minutes: 30 },
      ])
    ).toBe(21);
  });
  it("is undefined with no data", () => {
    expect(busiestHour([])).toBeUndefined();
  });
});

describe("hourLabel", () => {
  it("formats an hour of the day", () => {
    expect(hourLabel(0)).toBe("12 AM");
    expect(hourLabel(18)).toBe("6 PM");
  });
});
