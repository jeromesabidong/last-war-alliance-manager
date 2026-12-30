"use client";

import { ListPlus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { DateField } from "@/components/date-field";
import { FieldError } from "@/components/field-error";
import { TrackerIcon } from "@/components/tracker-icon";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Member } from "@/data/members";
import type { Tracker } from "@/data/trackers";
import { isDay } from "@/lib/calendar";
import { KIND_DETAILS, TRACKER_KINDS } from "@/lib/trackers";
import { useTrackerChange } from "./use-tracker-change";

type Props = {
  member: Member;
  /** Those the member does not have yet. */
  trackers: Tracker[];
  today: string;
};

/** Attaches a tracker and makes its first log entry. */
export function AttachDialog(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button disabled={props.trackers.length === 0} />}>
        <ListPlus data-icon="inline-start" aria-hidden />
        Attach tracker
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Attach tracker</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            Also makes the first log entry for {props.member.name}.
          </DialogDescription>
        </DialogHeader>
        <AttachForm {...props} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it always starts empty.
function AttachForm({ member, trackers, today, onSaved }: Props & { onSaved: () => void }) {
  const [trackerId, setTrackerId] = useState<string | null>(null);
  const [date, setDate] = useState(today);
  const [showErrors, setShowErrors] = useState(false);
  const { pending, save } = useTrackerChange(member.id);

  const tracker = trackers.find(({ id }) => id === trackerId);
  const needsDate = tracker?.type === "date";
  const missing = showErrors && !tracker;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!tracker || (needsDate && !isDay(date))) return setShowErrors(true);
    save(
      { type: "attach", trackerId: tracker.id, date: needsDate ? date : null },
      `Tracker attached: ${tracker.name}.`,
      onSaved,
    );
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <Label htmlFor="attach-tracker">Tracker</Label>
        <Select
          items={trackers.map(({ id, name }) => ({ value: id, label: name }))}
          value={trackerId}
          onValueChange={setTrackerId}
        >
          <SelectTrigger
            id="attach-tracker"
            className="w-full min-w-0"
            aria-invalid={missing || undefined}
            aria-describedby={missing ? "attach-tracker-error" : undefined}
          >
            <SelectValue placeholder="Choose a tracker" />
          </SelectTrigger>
          <SelectContent>
            {TRACKER_KINDS.map((kind) => {
              const ofKind = trackers.filter((option) => option.kind === kind);
              return (
                ofKind.length > 0 && (
                  <SelectGroup key={kind}>
                    <SelectLabel>{KIND_DETAILS[kind].label}</SelectLabel>
                    {ofKind.map(({ id, name, icon }) => (
                      <SelectItem key={id} value={id}>
                        <TrackerIcon name={icon} />
                        {name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )
              );
            })}
          </SelectContent>
        </Select>
        <FieldError
          id="attach-tracker-error"
          message={missing ? "Choose a tracker from the list." : undefined}
        />
      </div>
      {needsDate && (
        <DateField
          value={date}
          onChange={setDate}
          error={showErrors && !isDay(date) ? "Enter a valid date." : undefined}
        />
      )}
      {tracker?.type === "count" && <p className="text-muted-foreground">The count starts at 1.</p>}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          <ListPlus data-icon="inline-start" aria-hidden />
          {pending ? "Attaching…" : "Attach tracker"}
        </Button>
      </DialogFooter>
    </form>
  );
}
