"use server";

import { revalidatePath } from "next/cache";
import { addTracker, deleteTracker, trackMembers, updateTracker } from "@/data/trackers";
import { requireSession } from "@/lib/auth";
import { isDay } from "@/lib/calendar";
import {
  MAX_TRACKED_MEMBERS,
  MAX_TRACKER_NAME,
  isTrackerIcon,
  isTrackerKind,
  isTrackerType,
} from "@/lib/trackers";

export type TrackerFormState = {
  name: string;
  errors?: { name?: string; form?: string };
  saved?: boolean;
};

/** Updates the tracker with the submitted id, or adds a new one if there is no id. */
export async function saveTracker(
  _prev: TrackerFormState,
  formData: FormData,
): Promise<TrackerFormState> {
  await requireSession();

  const id = formData.get("id");
  const name = String(formData.get("name") ?? "").trim();
  const kind = formData.get("kind");
  const icon = formData.get("icon");
  const type = formData.get("type");

  if (!name) return { name, errors: { name: "Enter what this tracker records." } };
  if (name.length > MAX_TRACKER_NAME)
    return { name, errors: { name: `Use ${MAX_TRACKER_NAME} characters or fewer.` } };
  if (!isTrackerKind(kind)) return { name, errors: { form: "Choose positive, negative or generic." } };
  if (!isTrackerIcon(icon)) return { name, errors: { form: "Choose an icon from the list." } };

  try {
    let saved: boolean;
    if (id !== null) saved = await updateTracker({ id: String(id), name, kind, icon });
    else if (isTrackerType(type)) saved = await addTracker({ name, kind, icon, type });
    else return { name, errors: { form: "Choose count or date." } };
    if (!saved) return { name, errors: { name: "A tracker with this name already exists." } };
  } catch (error) {
    console.error("Saving a tracker failed", error);
    const form =
      id === null
        ? "Tracker not added. The database is unavailable. Try again."
        : "Changes not saved. Refresh the page and try again.";
    return { name, errors: { form } };
  }

  revalidatePath("/trackers");
  if (id !== null) revalidatePath(`/trackers/${String(id)}`);
  return { name, saved: true };
}

/** Does not refresh the page, because the deleted tracker's own page is open. Leave it afterwards. */
export async function deleteTrackerAndRecords(id: string): Promise<{ error?: string }> {
  await requireSession();
  try {
    await deleteTracker(String(id));
  } catch (error) {
    console.error("Deleting a tracker failed", error);
    return { error: "Tracker not deleted. Refresh the page and try again." };
  }
  return {};
}

/** Logs members in a tracker. Returns how many were logged, which leaves out those skipped. */
export async function trackMembersInTracker(
  id: string,
  members: string[],
  date: string | null,
): Promise<{ error: string } | { logged: number }> {
  await requireSession();
  try {
    // Sent by the browser, so the types above are not guaranteed.
    const trackerId = String(id);
    const memberIds = [...new Set(members.map(String))];
    if (memberIds.length === 0 || memberIds.length > MAX_TRACKED_MEMBERS)
      return { error: `Nobody tracked. Choose 1 to ${MAX_TRACKED_MEMBERS} members.` };
    if (date !== null && !isDay(date)) return { error: "Nobody tracked. Enter a valid date." };

    const logged = await trackMembers(trackerId, memberIds, date);
    revalidatePath("/trackers");
    revalidatePath(`/trackers/${trackerId}`);
    revalidatePath("/members/[id]", "page");
    return { logged };
  } catch (error) {
    console.error("Tracking members failed", error);
    return { error: "Members not tracked. Refresh the page to check, then try again." };
  }
}
