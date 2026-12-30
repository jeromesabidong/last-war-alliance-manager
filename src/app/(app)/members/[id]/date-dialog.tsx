"use client";

import { CalendarPlus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { DateField } from "@/components/date-field";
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
import type { Tracker } from "@/data/trackers";
import { isDay } from "@/lib/calendar";
import { useTrackerChange } from "./use-tracker-change";

type Props = {
  memberId: string;
  tracker: Tracker;
  /** The days already logged. */
  dates: string[];
  today: string;
};

export function DateDialog(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <CalendarPlus data-icon="inline-start" aria-hidden />
        Log date<span className="sr-only"> in {props.tracker.name}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log date</DialogTitle>
          <DialogDescription className="wrap-anywhere">In {props.tracker.name}.</DialogDescription>
        </DialogHeader>
        <DateForm {...props} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it always starts from today.
function DateForm({ memberId, tracker, dates, today, onSaved }: Props & { onSaved: () => void }) {
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string>();
  const { pending, save } = useTrackerChange(memberId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isDay(date)) return setError("Enter a valid date.");
    if (dates.includes(date)) return setError("This date is already logged. Choose another one.");
    save(
      { type: "date", trackerId: tracker.id, date, on: true },
      `Date logged: ${tracker.name}, ${showDay(date)}.`,
      onSaved,
    );
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
      <DateField
        value={date}
        onChange={(next) => {
          setDate(next);
          setError(undefined);
        }}
        error={error}
      />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          <CalendarPlus data-icon="inline-start" aria-hidden />
          {pending ? "Logging…" : "Log date"}
        </Button>
      </DialogFooter>
    </form>
  );
}
