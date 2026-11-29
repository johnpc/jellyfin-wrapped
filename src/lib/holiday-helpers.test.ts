import { format } from "date-fns";
import { describe, expect, it } from "vitest";
import { getHolidayDatesIn } from "./holiday-helpers";

const on = (from: string, to: string) => {
  const dates = getHolidayDatesIn(
    new Date(`${from}T12:00:00`),
    new Date(`${to}T08:00:00`)
  );
  return Object.fromEntries(
    Object.entries(dates).map(([name, date]) => [
      name,
      date && format(date, "yyyy-MM-dd"),
    ])
  );
};

describe("holidays inside a timeframe", () => {
  it("finds all of them in a calendar year", () => {
    expect(on("2025-01-01", "2025-12-31")).toEqual({
      christmas: "2025-12-25",
      christmasEve: "2025-12-24",
      halloween: "2025-10-31",
      valentines: "2025-02-14",
    });
  });

  it("leaves out those outside it", () => {
    expect(on("2026-01-01", "2026-03-31")).toEqual({
      christmas: null,
      christmasEve: null,
      halloween: null,
      valentines: "2026-02-14",
    });
  });

  it("takes each one from whichever year falls inside", () => {
    expect(on("2025-11-29", "2026-11-29")).toEqual({
      christmas: "2025-12-25",
      christmasEve: "2025-12-24",
      halloween: "2026-10-31",
      valentines: "2026-02-14",
    });
  });

  it("takes the latest when the timeframe holds two", () => {
    expect(on("2024-10-01", "2026-01-01").halloween).toBe("2025-10-31");
  });

  it("counts the first and last day, whatever the time", () => {
    expect(on("2026-02-14", "2026-02-14").valentines).toBe("2026-02-14");
    expect(on("2026-10-31", "2026-10-31").halloween).toBe("2026-10-31");
  });

  it("can hold Christmas Eve without Christmas", () => {
    expect(on("2026-12-01", "2026-12-24")).toMatchObject({
      christmasEve: "2026-12-24",
      christmas: null,
    });
  });
});
