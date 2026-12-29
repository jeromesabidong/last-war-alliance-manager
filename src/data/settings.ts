import "server-only";
import { cache } from "react";
import { requireSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { serverWeek } from "@/lib/time";
import { SETTINGS_ID, SettingsModel } from "@/models/settings";

export type Settings = {
  allianceName: string;
  serverNumber: number;
  /** Monday of the last week marked as a save week. Any other week counts as unset. */
  saveWeek: string | null;
};

/** Returns null until the settings are first saved. */
export const getSettings = cache(async (): Promise<Settings | null> => {
  await requireSession();
  await connectDb();
  const doc = await SettingsModel.findById(SETTINGS_ID).lean();
  return (
    doc && {
      allianceName: doc.allianceName,
      serverNumber: doc.serverNumber,
      saveWeek: doc.saveWeek ?? null,
    }
  );
});

export async function saveSettings({
  allianceName,
  serverNumber,
}: Pick<Settings, "allianceName" | "serverNumber">): Promise<void> {
  await requireSession();
  await connectDb();
  await SettingsModel.updateOne(
    { _id: SETTINGS_ID },
    { $set: { allianceName, serverNumber } },
    { upsert: true },
  );
}

/** Marks or unsets the current server week as a save week. The settings must already exist. */
export async function setSaveWeek(on: boolean): Promise<void> {
  await requireSession();
  await connectDb();
  const { matchedCount } = await SettingsModel.updateOne(
    { _id: SETTINGS_ID },
    on ? { $set: { saveWeek: serverWeek(new Date()) } } : { $unset: { saveWeek: "" } },
  );
  if (matchedCount === 0) throw new Error("The settings have not been saved yet");
}
