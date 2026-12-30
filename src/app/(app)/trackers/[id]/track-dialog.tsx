"use client";

import { UserCheck, X } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { DateField } from "@/components/date-field";
import { FieldError } from "@/components/field-error";
import { MembersCombobox } from "@/components/member-combobox";
import { showDay } from "@/components/tracker-log";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import type { Member } from "@/data/members";
import type { Tracker } from "@/data/trackers";
import { isDay } from "@/lib/calendar";
import { showToast } from "@/lib/toast";
import { MAX_TRACKED_MEMBERS, countOf } from "@/lib/trackers";
import { trackMembersInTracker } from "../actions";

type Props = { tracker: Tracker; members: Member[]; today: string };

/** Logs several members at once in this tracker. */
export function TrackDialog(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    // A stray tap outside must not throw away a long list of members.
    <Dialog open={open} onOpenChange={setOpen} disablePointerDismissal>
      <DialogTrigger render={<Button disabled={props.members.length === 0} />}>
        <UserCheck data-icon="inline-start" aria-hidden />
        Track members
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Track members</DialogTitle>
          <DialogDescription>
            {props.tracker.type === "count"
              ? "Adds 1 to each member's count. New members start at 1."
              : "Logs the date for each member. Those who already have it are skipped."}
          </DialogDescription>
        </DialogHeader>
        <TrackForm {...props} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it always starts empty.
function TrackForm({ tracker, members, today, onSaved }: Props & { onSaved: () => void }) {
  const [picked, setPicked] = useState<Member[]>([]);
  const [date, setDate] = useState(today);
  const [showErrors, setShowErrors] = useState(false);
  const [pending, startTransition] = useTransition();

  const needsDate = tracker.type === "date";
  const missing = showErrors && picked.length === 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (picked.length === 0 || (needsDate && !isDay(date))) return setShowErrors(true);
    startTransition(async () => {
      try {
        const result = await trackMembersInTracker(
          tracker.id,
          picked.map(({ id }) => id),
          needsDate ? date : null,
        );
        if ("error" in result) return showToast(result.error, "error");
        showToast(describeResult(result.logged));
        startTransition(onSaved);
      } catch (cause) {
        console.error("Tracking members failed", cause);
        showToast("Members not tracked. Refresh the page to check, then try again.", "error");
      }
    });
  };

  const describeResult = (logged: number) => {
    const skipped = picked.length - logged;
    if (logged === 0) return `Nobody new to track. Already logged on ${showDay(date)}.`;
    const who = picked.length === 1 ? picked[0].name : countOf(logged, "member");
    return `Tracked: ${who}.${skipped > 0 ? ` Skipped ${skipped} already logged.` : ""}`;
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <Label htmlFor="track-members">Members</Label>
        <MembersCombobox
          id="track-members"
          members={members}
          value={picked}
          onChange={setPicked}
          max={MAX_TRACKED_MEMBERS}
          invalid={missing}
          describedBy={missing ? "track-members-error" : undefined}
        />
        <FieldError
          id="track-members-error"
          message={missing ? "Choose at least one member from the list." : undefined}
        />
      </div>
      {needsDate && (
        <DateField
          value={date}
          onChange={setDate}
          error={showErrors && !isDay(date) ? "Enter a valid date." : undefined}
        />
      )}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          <UserCheck data-icon="inline-start" aria-hidden />
          {pending ? "Tracking…" : "Track members"}
        </Button>
      </DialogFooter>
    </form>
  );
}
