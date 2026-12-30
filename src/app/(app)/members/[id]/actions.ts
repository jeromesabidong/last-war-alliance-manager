"use server";

import { revalidatePath } from "next/cache";
import { attachTracker, changeCount, changeDate, removeTracker } from "@/data/trackers";
import { requireSession } from "@/lib/auth";
import { isDay } from "@/lib/calendar";

export type TrackerAction = { trackerId: string } & (
  | { type: "attach"; date: string | null }
  | { type: "remove" }
  | { type: "count"; change: 1 | -1 }
  | { type: "date"; date: string; on: boolean }
);

/** Changes one tracker of one member. Returns an error message if it did not work. */
export async function changeMemberTracker(
  id: string,
  action: TrackerAction,
): Promise<{ error?: string }> {
  await requireSession();

  try {
    // Sent by the browser, so the types above are not guaranteed.
    const memberId = String(id);
    const trackerId = String(action.trackerId);
    switch (action.type) {
      case "attach": {
        const { date } = action;
        if (date !== null && !isDay(date))
          return { error: "Tracker not attached. Enter a valid date." };
        if (!(await attachTracker(trackerId, memberId, date)))
          return { error: "Tracker not attached. This member already has it. Refresh the page." };
        break;
      }
      case "remove":
        if (!(await removeTracker(trackerId, memberId)))
          return { error: "Tracker not removed. It may already be gone. Refresh the page." };
        break;
      case "count":
        if (!(await changeCount(trackerId, memberId, action.change === 1 ? 1 : -1)))
          return {
            error: "Count not changed. It cannot go below zero. Refresh the page and try again.",
          };
        break;
      case "date": {
        const { date } = action;
        const on = action.on === true;
        if (!isDay(date)) return { error: "Date not logged. Enter a valid date." };
        if (!(await changeDate(trackerId, memberId, date, on)))
          return {
            error: on
              ? "Date not logged. It is already logged, or the tracker was removed."
              : "Date not removed. Refresh the page and try again.",
          };
        break;
      }
      default:
        return { error: "Nothing changed. Refresh the page and try again." };
    }
    revalidatePath(`/members/${memberId}`);
    revalidatePath(`/trackers/${trackerId}`);
    revalidatePath("/trackers");
  } catch (error) {
    console.error("Changing a member's tracker failed", error);
    return { error: "Nothing changed. Refresh the page and try again." };
  }
  return {};
}
