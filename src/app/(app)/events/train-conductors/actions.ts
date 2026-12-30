"use server";

import { revalidatePath } from "next/cache";
import {
  passConductors,
  removeConductors,
  setConductors,
  swapConductors,
  undoPass,
} from "@/data/train-days";
import { requireSession } from "@/lib/auth";
import { isDay } from "@/lib/calendar";
import {
  MAX_CONDUCTORS,
  MAX_TRAIN_DAYS,
  type TrainAssignment,
  type TrainPass,
  type TrainSpot,
} from "@/lib/train";

export type TrainChange =
  | { type: "set"; days: TrainAssignment[] }
  | { type: "pass"; days: TrainPass[] }
  | { type: "swap"; days: [TrainSpot, TrainSpot] }
  | { type: "undo-pass" | "remove"; days: { date: string }[] };

/** Changes up to a week of days at once. Returns an error message if it did not work. */
export async function changeTrainDays(change: TrainChange): Promise<{ error?: string }> {
  await requireSession();

  try {
    // Sent by the browser, so the types above are not guaranteed.
    const dates = change.days.map(({ date }) => date);
    if (dates.length === 0 || new Set(dates).size !== dates.length || !dates.every(isDay))
      return { error: "Nothing changed. Select days in the calendar and try again." };
    if (dates.length > MAX_TRAIN_DAYS)
      return { error: `Nothing changed. Select up to ${MAX_TRAIN_DAYS} days at a time.` };

    switch (change.type) {
      case "set": {
        const days = change.days.map(({ date, memberIds }) => ({
          date,
          memberIds: [...new Set(memberIds.map(String))],
        }));
        if (days.some(({ memberIds: { length } }) => length === 0 || length > MAX_CONDUCTORS))
          return {
            error: `Nothing changed. Choose one to ${MAX_CONDUCTORS} members for each day.`,
          };
        await setConductors(days);
        break;
      }
      case "pass": {
        const days = change.days.map(({ date, passes }) => ({
          date,
          passes: passes.map(({ from, to }) => ({ from: String(from), to: to ? String(to) : null })),
        }));
        if (!(await passConductors(days)))
          return {
            error:
              "Pass not saved. The role can only go to someone who is not already a conductor that day. Refresh the page and try again.",
          };
        break;
      }
      case "swap": {
        const [a, b] = change.days.map(({ date, memberId }) => ({
          date,
          memberId: String(memberId),
        }));
        if (change.days.length !== 2)
          return { error: "Days not swapped. Select two days that have a conductor." };
        if (!(await swapConductors(a, b)))
          return {
            error:
              "Days not swapped. One of these members already has a part in the other day. Choose someone else, or refresh the page and try again.",
          };
        break;
      }
      case "undo-pass":
        await undoPass(dates);
        break;
      case "remove":
        await removeConductors(dates);
        break;
      default:
        return { error: "Nothing changed. Refresh the page and try again." };
    }
  } catch (error) {
    console.error("Changing train conductors failed", error);
    return { error: "Nothing changed. Refresh the page and try again." };
  }

  revalidatePath("/events/train-conductors");
  // The dashboard shows this week's conductors.
  revalidatePath("/");
  revalidatePath("/events");
  // The train conductor tracker follows the calendar.
  revalidatePath("/trackers");
  revalidatePath("/trackers/[id]", "page");
  revalidatePath("/members/[id]", "page");
  return {};
}
