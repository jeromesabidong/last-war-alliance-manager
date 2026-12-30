import { useTransition } from "react";
import { showToast } from "@/lib/toast";
import { changeMemberTracker, type TrackerAction } from "./actions";

/** Saves a change without letting a lost connection throw. */
export async function saveTrackerChange(memberId: string, action: TrackerAction) {
  try {
    return await changeMemberTracker(memberId, action);
  } catch (cause) {
    console.error("Changing a member's tracker failed", cause);
    return { error: "Nothing changed. Check your connection and try again." };
  }
}

/** Saves a change in a transition and reports the result. */
export function useTrackerChange(memberId: string) {
  const [pending, startTransition] = useTransition();
  const save = (action: TrackerAction, message: string, onSaved?: () => void) =>
    startTransition(async () => {
      const { error } = await saveTrackerChange(memberId, action);
      showToast(error ?? message, error ? "error" : "success");
      if (!error) startTransition(() => onSaved?.());
    });
  return { pending, save };
}
