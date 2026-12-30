"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { RemoveDialog } from "@/components/remove-dialog";
import { Button } from "@/components/ui/button";
import type { Tracker } from "@/data/trackers";
import { deleteTrackerAndRecords } from "../actions";

export function DeleteTracker({ tracker }: { tracker: Tracker }) {
  const router = useRouter();
  return (
    <RemoveDialog
      trigger={<Button variant="destructive-ghost" />}
      title="Delete tracker?"
      description={`Deletes ${tracker.name} with every member's records and the log. This cannot be undone.`}
      label="Delete tracker"
      message={`Tracker deleted: ${tracker.name}.`}
      remove={() => deleteTrackerAndRecords(tracker.id)}
      onRemoved={() => router.replace("/trackers")}
    >
      <Trash2 data-icon="inline-start" aria-hidden />
      Delete tracker
    </RemoveDialog>
  );
}
