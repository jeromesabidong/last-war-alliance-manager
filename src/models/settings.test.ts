import { describe, expect, it } from "vitest";
import { SETTINGS_ID, SettingsModel } from "@/models/settings";
import { setupTestDatabase } from "../../test/database";

setupTestDatabase();

const valid = { _id: SETTINGS_ID, allianceName: "Night Watch", serverNumber: 1234 };

const DOCUMENT_FAILED_VALIDATION = 121;
const DUPLICATE_KEY = 11000;

describe("SettingsModel", () => {
  it("saves and reads back the settings with timestamps", async () => {
    await SettingsModel.create(valid);

    expect(await SettingsModel.findById(SETTINGS_ID).lean()).toEqual({
      ...valid,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it("keeps names in other scripts intact", async () => {
    await SettingsModel.create({ ...valid, allianceName: "夜の番人 Стража" });

    expect((await SettingsModel.findById(SETTINGS_ID).lean())?.allianceName).toBe("夜の番人 Стража");
  });

  it.each(["_id", "allianceName", "serverNumber"] as const)("requires %s", async (field) => {
    const settings = new SettingsModel({ ...valid, [field]: undefined });

    await expect(settings.validate()).rejects.toMatchObject({
      errors: { [field]: { kind: "required" } },
    });
  });

  it("rejects a server number that is not a number", async () => {
    const settings = new SettingsModel({ ...valid, serverNumber: "12a" });

    await expect(settings.validate()).rejects.toMatchObject({
      errors: { serverNumber: { name: "CastError" } },
    });
  });
});

describe("settings upsert", () => {
  const save = (values: { allianceName: string; serverNumber: number }) =>
    SettingsModel.updateOne({ _id: SETTINGS_ID }, { $set: values }, { upsert: true });

  it("creates the record, then updates it in place", async () => {
    await save({ allianceName: "Night Watch", serverNumber: 1234 });
    const first = await SettingsModel.findById(SETTINGS_ID).lean().orFail();

    await save({ allianceName: "Day Watch", serverNumber: 77 });
    const second = await SettingsModel.findById(SETTINGS_ID).lean().orFail();

    expect(await SettingsModel.countDocuments()).toBe(1);
    expect(second).toMatchObject({ allianceName: "Day Watch", serverNumber: 77 });
    expect(second.createdAt).toEqual(first.createdAt);
    expect(second.updatedAt.getTime()).toBeGreaterThanOrEqual(first.updatedAt.getTime());
  });
});

// These rules live in the migration, so they hold even if the app has a bug.
describe("settings collection rules", () => {
  it.each([
    ["a different _id", { _id: "other" }],
    ["an empty alliance name", { allianceName: "" }],
    ["a blank alliance name", { allianceName: "   " }],
    ["an alliance name over 50 characters", { allianceName: "a".repeat(51) }],
    ["server number 0", { serverNumber: 0 }],
    ["a negative server number", { serverNumber: -1 }],
    ["a fractional server number", { serverNumber: 1.5 }],
    ["a save week that is not a date", { saveWeek: "yes" }],
  ])("reject %s", async (_case, change) => {
    await expect(
      SettingsModel.create([{ ...valid, ...change }], { validateBeforeSave: false }),
    ).rejects.toMatchObject({ code: DOCUMENT_FAILED_VALIDATION });
  });

  it("accept the limits", async () => {
    await expect(
      SettingsModel.create({ ...valid, allianceName: "a".repeat(50), serverNumber: 1 }),
    ).resolves.toBeDefined();
  });

  it("reject a second record", async () => {
    await SettingsModel.create(valid);

    await expect(SettingsModel.create(valid)).rejects.toMatchObject({ code: DUPLICATE_KEY });
  });
});
