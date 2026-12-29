import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getSettings, saveSettings, setSaveWeek } from "@/data/settings";
import { serverWeek } from "@/lib/time";
import { SETTINGS_ID, SettingsModel } from "@/models/settings";
import { setupTestDatabase } from "../../test/database";

vi.mock("@/lib/auth", () => ({ requireSession: async () => {} }));

setupTestDatabase();

const alliance = { allianceName: "Night Watch", serverNumber: 1234 };

describe("setSaveWeek", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-07-08T12:00:00Z") }));
  afterEach(() => void vi.useRealTimers());

  it("marks the current server week, then unsets it", async () => {
    await saveSettings(alliance);
    expect((await getSettings())?.saveWeek).toBeNull();

    await setSaveWeek(true);
    expect((await getSettings())?.saveWeek).toBe("2026-07-06");

    await setSaveWeek(false);
    expect((await getSettings())?.saveWeek).toBeNull();
  });

  it("no longer matches once the next server week starts", async () => {
    await saveSettings(alliance);
    await setSaveWeek(true);
    const { saveWeek } = (await getSettings())!;

    expect(serverWeek(new Date("2026-07-13T01:59:59Z"))).toBe(saveWeek);
    expect(serverWeek(new Date("2026-07-13T02:00:00Z"))).not.toBe(saveWeek);
  });

  it("survives saving the alliance settings", async () => {
    await saveSettings(alliance);
    await setSaveWeek(true);
    await saveSettings({ ...alliance, allianceName: "Day Watch" });

    expect(await getSettings()).toMatchObject({ allianceName: "Day Watch", saveWeek: "2026-07-06" });
  });

  it("fails without creating a record when there are no settings", async () => {
    await expect(setSaveWeek(true)).rejects.toThrow();
    expect(await SettingsModel.countDocuments({ _id: SETTINGS_ID })).toBe(0);
  });
});
