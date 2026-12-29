import { describe, expect, it } from "vitest";
import {
  formatDay,
  formatRelativeDay,
  fromLocalDate,
  isDay,
  isMonth,
  monthWeeks,
  shiftMonth,
  toLocalDate,
} from "@/lib/calendar";
import { serverDate } from "@/lib/time";

describe("calendar days", () => {
  it("accept only days that exist", () => {
    expect(["2026-12-30", "2028-02-29"].every(isDay)).toBe(true);
    for (const value of ["2026-02-29", "2026-13-01", "2026-04-31", "2026-1-1", "", null, 5])
      expect(isDay(value)).toBe(false);
  });

  it("accept only real months", () => {
    expect(isMonth("2026-12")).toBe(true);
    for (const value of ["2026-00", "2026-13", "2026-1", undefined, ["2026-12"]])
      expect(isMonth(value)).toBe(false);
  });

  it("move between months across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });

  it("cover a month with full weeks", () => {
    expect(monthWeeks("2026-12")).toEqual({ from: "2026-11-30", to: "2027-01-03" });
    expect(monthWeeks("2027-02")).toEqual({ from: "2027-02-01", to: "2027-02-28" });
  });

  it("keep the same day through a local date", () => {
    expect(fromLocalDate(toLocalDate("2026-03-01"))).toBe("2026-03-01");
  });

  it("format without shifting the day", () => {
    expect(formatDay("2026-12-30", { weekday: "short", day: "numeric" })).toBe("30 Wed");
  });
});

describe("formatRelativeDay", () => {
  it.each([
    ["2026-12-29", "today"],
    ["2026-12-30", "tomorrow"],
    ["2026-12-28", "yesterday"],
    ["2027-01-05", "in 7 days"],
    ["2026-12-16", "13 days ago"],
    ["2026-12-15", "2 weeks ago"],
    ["2026-10-30", "2 months ago"],
    ["2025-12-29", "1 year ago"],
  ])("%s is %s", (day, expected) => {
    expect(formatRelativeDay(day, "2026-12-29")).toBe(expected);
  });
});

describe("serverDate", () => {
  it("changes at 02:00 UTC", () => {
    expect(serverDate(new Date("2026-12-31T01:59:59Z"))).toBe("2026-12-30");
    expect(serverDate(new Date("2026-12-31T02:00:00Z"))).toBe("2026-12-31");
  });
});
