import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { getDuelDays, updateDuelDay } from "@/data/duel-days";
import { parseDuelDay, toDuelDayValues } from "@/lib/alliance-duel";
import { WEEKDAYS } from "@/lib/time";
import { DuelDayModel } from "@/models/duel-day";
import { setupTestDatabase } from "../../test/database";

vi.mock("@/lib/auth", () => ({ requireSession: async () => {} }));

setupTestDatabase();

const DOCUMENT_FAILED_VALIDATION = 121;

// Collections are emptied after each test, so put the migration's defaults back.
let defaults: object[];
beforeAll(async () => {
  defaults = await DuelDayModel.collection.find().toArray();
});
beforeEach(async () => {
  await DuelDayModel.deleteMany({});
  await DuelDayModel.collection.insertMany(defaults as never);
});

describe("duel days", () => {
  it("start with the default schedule, Monday to Sunday", async () => {
    const days = await getDuelDays();

    expect(days.map(({ weekday }) => weekday)).toEqual([...WEEKDAYS]);
    expect(days.map(({ theme }) => theme)).toEqual([
      "Radar training",
      "Base expansion",
      "Age of science",
      "Train heroes",
      "Total mobilization",
      "Enemy buster",
      "Free day",
    ]);
    expect(days[0].armsRace).toEqual({ event: "Drone Boost", startHour: 12, endHour: 16 });
    expect(days[5].warning).toContain("shield");
  });

  it("have defaults that can be saved unchanged from the form", async () => {
    for (const { weekday, ...details } of await getDuelDays()) {
      expect(parseDuelDay(toDuelDayValues({ weekday, ...details }))).toEqual({ details });
    }
  });

  it("replace every detail of one day and leave the others alone", async () => {
    const before = await getDuelDays();
    const monday = {
      weekday: "Mon" as const,
      theme: "Радар",
      points: ["One"],
      prepare: [],
      steps: ["Two", "Two"],
      warning: "Careful",
      armsRace: null,
    };
    await updateDuelDay(monday);
    expect(await getDuelDays()).toEqual([monday, ...before.slice(1)]);

    const restored = { ...monday, warning: null, armsRace: before[0].armsRace };
    await updateDuelDay(restored);
    expect((await getDuelDays())[0]).toEqual(restored);
  });

  it("fail to load or update when a day is missing", async () => {
    const [monday] = await getDuelDays();
    await DuelDayModel.deleteOne({ _id: "Mon" });

    await expect(getDuelDays()).rejects.toThrow("Mon");
    await expect(updateDuelDay(monday)).rejects.toThrow("Mon");
  });
});

// These rules live in the migration, so they hold even if the app has a bug.
describe("duel day collection rules", () => {
  it.each([
    ["a blank theme", { theme: " " }],
    ["a blank item", { points: [""] }],
    ["an item over 500 characters", { steps: ["a".repeat(501)] }],
    ["more than 30 items", { prepare: Array(31).fill("a") }],
    ["an hour past midnight", { armsRace: { event: "Drone Boost", startHour: 12, endHour: 25 } }],
  ])("reject %s", async (_case, change) => {
    await expect(
      DuelDayModel.collection.updateOne({ _id: "Mon" as never }, { $set: change }),
    ).rejects.toMatchObject({ code: DOCUMENT_FAILED_VALIDATION });
  });
});
