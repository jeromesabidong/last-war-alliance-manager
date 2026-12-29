import { describe, expect, it } from "vitest";
import { formatDuelDay, parseDuelDay, toDuelDayValues, type DuelDay } from "@/lib/alliance-duel";

const day: DuelDay = {
  weekday: "Mon",
  theme: "Radar training",
  points: ["Use 1 stamina", "Gather 100 food"],
  prepare: [],
  steps: ["Collect all radar tasks."],
  warning: null,
  armsRace: { event: "Drone Boost", startHour: 12, endHour: 16 },
};
const values = toDuelDayValues(day);

describe("parseDuelDay", () => {
  it("returns the same details when nothing was changed", () => {
    const { weekday, ...details } = day;
    expect(weekday).toBe("Mon");
    expect(parseDuelDay(values)).toEqual({ details });
  });

  it("reads one item per line, skipping blank lines", () => {
    expect(parseDuelDay({ ...values, points: " One \r\n\r\nTwo\n  \n" })).toMatchObject({
      details: { points: ["One", "Two"] },
    });
  });

  it("drops the warning and the best time when they are cleared", () => {
    expect(
      parseDuelDay({ ...values, warning: "  ", event: "", startHour: "", endHour: "" }),
    ).toMatchObject({ details: { warning: null, armsRace: null } });
  });

  it.each([
    ["a blank theme", { theme: " " }, "theme"],
    ["a long theme", { theme: "a".repeat(51) }, "theme"],
    ["a long line", { steps: `ok\n${"a".repeat(501)}` }, "steps"],
    ["too many lines", { points: "a\n".repeat(31) }, "points"],
    ["a long warning", { warning: "a".repeat(501) }, "warning"],
    ["hours without an event", { event: "" }, "event"],
    ["an event without a start", { startHour: "" }, "startHour"],
    ["an hour that is not whole", { startHour: "1.5" }, "startHour"],
    ["an hour past midnight", { endHour: "25" }, "endHour"],
    ["an end before the start", { endHour: "12" }, "endHour"],
  ])("rejects %s", (_case, change, field) => {
    expect(parseDuelDay({ ...values, ...change })).toEqual({
      errors: { [field]: expect.any(String) },
    });
  });
});

describe("formatDuelDay", () => {
  it("writes the day as plain text, leaving out empty parts", () => {
    expect(formatDuelDay(day)).toBe(`Alliance Duel (VS) - Day 1 (Mon): Radar training
Best time: 12:00 - 16:00 server time, during Drone Boost in Arms Race

Earns points:
- Use 1 stamina
- Gather 100 food

On the day:
- Collect all radar tasks.`);
  });

  it("includes the warning", () => {
    expect(
      formatDuelDay({ ...day, warning: "Shield up.", points: [], steps: [], armsRace: null }),
    ).toBe("Alliance Duel (VS) - Day 1 (Mon): Radar training\n\nWarning: Shield up.");
  });
});
