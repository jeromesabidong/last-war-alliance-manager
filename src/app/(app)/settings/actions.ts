"use server";

import { revalidatePath } from "next/cache";
import { saveSettings } from "@/data/settings";
import { requireSession } from "@/lib/auth";

export type SettingsFormState = {
  values: { allianceName: string; serverNumber: string };
  errors?: { allianceName?: string; serverNumber?: string; form?: string };
  saved?: boolean;
};

export async function updateSettings(
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  await requireSession();

  const values = {
    allianceName: String(formData.get("allianceName") ?? "").trim(),
    serverNumber: String(formData.get("serverNumber") ?? "").trim(),
  };

  const errors: SettingsFormState["errors"] = {};
  if (!values.allianceName) errors.allianceName = "Enter the alliance name.";
  else if (values.allianceName.length > 50) errors.allianceName = "Use 50 characters or fewer.";
  if (!/^[1-9]\d{0,4}$/.test(values.serverNumber))
    errors.serverNumber = "Enter a whole number from 1 to 99999.";
  if (Object.keys(errors).length > 0) return { values, errors };

  try {
    await saveSettings({ ...values, serverNumber: Number(values.serverNumber) });
  } catch (error) {
    console.error("Saving settings failed", error);
    return { values, errors: { form: "Settings not saved. The database is unavailable. Try again." } };
  }

  // The alliance name is in the layout, so refresh every page.
  revalidatePath("/", "layout");
  return { values, saved: true };
}
