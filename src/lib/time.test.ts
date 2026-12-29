import { describe, expect, it } from "vitest";
import { formatClock, SERVER_TIME_ZONE, serverMoment, serverWeekday, WEEKDAYS } from "@/lib/time";

describe("formatClock", () => {
  it("shows server time two hours behind UTC, on the previous day after midnight UTC", () => {
    expect(formatClock(new Date("2026-07-01T01:30:05Z"), SERVER_TIME_ZONE, "en-GB")).toEqual({
      time: "23:30:05",
      date: expect.stringContaining("30 Jun"),
      offset: "UTC-2",
    });
  });

  it("keeps the server offset fixed all year", () => {
    const hours = ["2026-01-15T12:00:00Z", "2026-07-15T12:00:00Z"].map(
      (moment) => formatClock(new Date(moment), SERVER_TIME_ZONE, "en-GB").time,
    );
    expect(hours).toEqual(["10:00:00", "10:00:00"]);
  });

  it("follows the locale's clock and shows partial-hour offsets", () => {
    const clock = formatClock(new Date("2026-07-01T12:00:00Z"), "Asia/Kolkata", "en-US");
    expect(clock.time).toMatch(/^5:30:00\sPM$/);
    expect(clock.offset).toBe("UTC+5:30");
  });
});

describe("serverWeekday", () => {
  it.each([
    ["2026-07-06T01:59:59Z", "Sun"],
    ["2026-07-06T02:00:00Z", "Mon"],
    ["2026-07-13T01:59:59Z", "Sun"],
  ])("changes day at midnight server time: %s is %s", (moment, day) => {
    expect(WEEKDAYS[serverWeekday(new Date(moment))]).toBe(day);
  });
});

describe("serverMoment", () => {
  it.each([
    // 01:30 UTC on Tuesday is still Monday on the server.
    ["2026-07-07T01:30:00Z", 0, 12, "2026-07-06T14:00:00.000Z"],
    ["2026-07-07T02:00:00Z", 0, 0, "2026-07-07T02:00:00.000Z"],
    ["2026-07-07T02:00:00Z", -1, 4, "2026-07-06T06:00:00.000Z"],
  ])("from %s, %i days ahead at %i:00 is %s", (now, daysAhead, hour, expected) => {
    expect(serverMoment(new Date(now), daysAhead, hour).toISOString()).toBe(expected);
  });
});
