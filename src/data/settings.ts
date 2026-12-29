import "server-only";
import { cache } from "react";
import { requireSession } from "@/lib/auth";
import { connectDb } from "@/lib/db";
import { SETTINGS_ID, SettingsModel } from "@/models/settings";

export type Settings = { allianceName: string; serverNumber: number };

/** Returns null until the settings are first saved. */
export const getSettings = cache(async (): Promise<Settings | null> => {
  await requireSession();
  await connectDb();
  const doc = await SettingsModel.findById(SETTINGS_ID).lean();
  return doc && { allianceName: doc.allianceName, serverNumber: doc.serverNumber };
});

export async function saveSettings({ allianceName, serverNumber }: Settings): Promise<void> {
  await requireSession();
  await connectDb();
  await SettingsModel.updateOne(
    { _id: SETTINGS_ID },
    { $set: { allianceName, serverNumber } },
    { upsert: true },
  );
}
