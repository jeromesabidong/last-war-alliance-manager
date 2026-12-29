import { describe, expect, it } from "vitest";
import { formatTrainWeek } from "@/lib/train";

describe("formatTrainWeek", () => {
  it("writes one line per day, with passes and empty days", () => {
    expect(
      formatTrainWeek([
        {
          date: "2026-12-31",
          conductors: [
            { name: "Ann", passedTo: "Стража" },
            { name: "Bob", passedTo: null },
          ],
        },
        { date: "2027-01-01", conductors: [] },
      ]),
    ).toBe(`Train conductors this week (server time)

Thu, Dec 31: Ann (passed to Стража), Bob
Fri, Jan 1: No conductor`);
  });
});
