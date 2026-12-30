"use client";

import { Trash2 } from "lucide-react";
import { saveTrackerChange } from "@/app/(app)/members/[id]/use-tracker-change";
import { RemoveDialog } from "@/components/remove-dialog";
import { Button } from "@/components/ui/button";
import type { Member } from "@/data/members";
import type { Tracker } from "@/data/trackers";

/** Removes a tracker from one member, after confirming. */
export function RemoveTracker({
  member,
  tracker,
  iconOnly = false,
}: {
  member: Member;
  tracker: Tracker;
  iconOnly?: boolean;
}) {
  return (
    <RemoveDialog
      trigger={
        iconOnly ? (
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground"
            aria-label={`Remove ${tracker.name} from ${member.name}`}
          />
        ) : (
          <Button variant="destructive-ghost" className="self-start" />
        )
      }
      title="Remove tracker?"
      description={`Removes ${tracker.name} from ${member.name} and clears their ${
        tracker.type === "count" ? "count" : "dates"
      }. The log keeps the history.`}
      label="Remove tracker"
      message={`Tracker removed: ${member.name}, ${tracker.name}.`}
      remove={() => saveTrackerChange(member.id, { type: "remove", trackerId: tracker.id })}
    >
      {iconOnly ? (
        <Trash2 aria-hidden />
      ) : (
        <>
          <Trash2 data-icon="inline-start" aria-hidden />
          Remove tracker
          <span className="sr-only">
            {" "}
            {tracker.name} from {member.name}
          </span>
        </>
      )}
    </RemoveDialog>
  );
}
