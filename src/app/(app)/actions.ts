"use server";

import { revalidatePath } from "next/cache";
import { setSaveWeek } from "@/data/settings";
import { requireSession } from "@/lib/auth";

export type SaveWeekState = { error?: string };

export async function updateSaveWeek(
  _prev: SaveWeekState,
  formData: FormData,
): Promise<SaveWeekState> {
  await requireSession();
  try {
    await setSaveWeek(formData.get("saveWeek") === "yes");
  } catch (error) {
    console.error("Saving the save week failed", error);
    return { error: "Save week not changed. The database is unavailable. Try again." };
  }
  revalidatePath("/");
  return {};
}
