"use client";

import { ArrowLeftRight, ArrowRight, CopyCheck, Trash2, TrainFront, Undo2, X } from "lucide-react";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { FieldError } from "@/components/field-error";
import { MemberCombobox, MembersCombobox } from "@/components/member-combobox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Member } from "@/data/members";
import type { TrainDay } from "@/data/train-days";
import { formatDay } from "@/lib/calendar";
import { showToast } from "@/lib/toast";
import {
  MAX_CONDUCTORS,
  MAX_TRAIN_DAYS,
  type TrainAssignment,
  type TrainPass,
  type TrainSpot,
} from "@/lib/train";
import { cn } from "@/lib/utils";
import { changeTrainDays, type TrainChange } from "./actions";

/** "Wed, Dec 30" for one day, otherwise "3 days". */
const describe = (dates: string[]) =>
  dates.length === 1
    ? formatDay(dates[0], { weekday: "short", month: "short", day: "numeric" })
    : `${dates.length} days`;

/** What can be done with the selected days. Stays in view once a day is selected. */
export function TrainActions({
  selected,
  days,
  members,
  onClear,
}: {
  selected: string[];
  days: TrainDay[];
  members: Member[];
  onClear: () => void;
}) {
  const [open, setOpen] = useState<"set" | "pass" | "swap" | "remove" | null>(null);
  const [pending, startTransition] = useTransition();
  const close = (isOpen: boolean) => !isOpen && setOpen(null);

  const assigned = days.filter(({ date }) => selected.includes(date));
  const passed = assigned.filter(({ conductors }) => conductors.some(({ passedTo }) => passedTo));

  const save = (change: TrainChange, message: string) =>
    startTransition(async () => {
      let error: string | undefined;
      try {
        ({ error } = await changeTrainDays(change));
      } catch (cause) {
        console.error("Changing train conductors failed", cause);
        error = "Nothing changed. Check your connection and try again.";
      }
      showToast(error ?? message, error ? "error" : "success");
      if (error) return;
      startTransition(() => {
        setOpen(null);
        onClear();
      });
    });

  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-t bg-background py-2",
        selected.length > 0 && "sticky bottom-0 z-20",
      )}
    >
      <div className="flex min-h-11 items-center justify-between gap-4 md:min-h-9">
        <p role="status">
          {selected.length === 0
            ? "Select a day to use these actions"
            : `${selected.length} of ${MAX_TRAIN_DAYS} days selected`}
        </p>
        {selected.length > 0 && (
          <Button variant="ghost" disabled={pending} onClick={onClear}>
            <X data-icon="inline-start" aria-hidden />
            Clear selection
          </Button>
        )}
      </div>
      {/* Always shown, so people can see what is possible before they select a day. */}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending || selected.length === 0 || members.length === 0}
          onClick={() => setOpen("set")}
        >
          <TrainFront data-icon="inline-start" aria-hidden />
          Set conductors
        </Button>
        <Button
          variant="outline"
          disabled={pending || assigned.length === 0 || assigned.length !== selected.length}
          onClick={() => setOpen("pass")}
        >
          <ArrowRight data-icon="inline-start" aria-hidden />
          Mark as passed
        </Button>
        <Button
          variant="outline"
          disabled={pending || assigned.length !== 2 || selected.length !== 2}
          onClick={() => setOpen("swap")}
        >
          <ArrowLeftRight data-icon="inline-start" aria-hidden />
          Swap days
        </Button>
        <Button
          variant="outline"
          disabled={pending || passed.length === 0}
          onClick={() => {
            const dates = passed.map(({ date }) => date);
            save(
              { type: "undo-pass", days: dates.map((date) => ({ date })) },
              `Pass undone: ${describe(dates)}.`,
            );
          }}
        >
          <Undo2 data-icon="inline-start" aria-hidden />
          Undo pass
        </Button>
        <Button
          variant="destructive-ghost"
          disabled={pending || assigned.length === 0}
          onClick={() => setOpen("remove")}
        >
          <Trash2 data-icon="inline-start" aria-hidden />
          Remove conductors
        </Button>
      </div>

      <Dialog open={open === "set"} onOpenChange={close}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set conductors</DialogTitle>
            <DialogDescription>
              Choose up to {MAX_CONDUCTORS} members for each day. Replacing a conductor also clears
              their pass.
            </DialogDescription>
          </DialogHeader>
          <SetForm
            dates={selected}
            days={assigned}
            members={members}
            pending={pending}
            onSubmit={(days) => save({ type: "set", days }, `Conductors set: ${describe(selected)}.`)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={open === "pass"} onOpenChange={close}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as passed</DialogTitle>
            <DialogDescription>
              Choose who received the role. If a day has two conductors, leave out the one who kept it.
            </DialogDescription>
          </DialogHeader>
          <PassForm
            days={assigned}
            members={members}
            pending={pending}
            onSubmit={(days) => save({ type: "pass", days }, `Marked as passed: ${describe(selected)}.`)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={open === "swap"} onOpenChange={close}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Swap days</DialogTitle>
            <DialogDescription>
              These two conductors take each other&apos;s day. Any pass they made is cleared.
            </DialogDescription>
          </DialogHeader>
          <SwapForm
            days={assigned}
            members={members}
            pending={pending}
            onSubmit={(days) =>
              save(
                { type: "swap", days: [days[0], days[1]] },
                `Days swapped: ${days.map(({ date }) => describe([date])).join(" and ")}.`,
              )
            }
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={open === "remove"} onOpenChange={close}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove conductors?</AlertDialogTitle>
            <AlertDialogDescription>
              Clears the conductors and any pass on {describe(assigned.map(({ date }) => date))}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <X data-icon="inline-start" aria-hidden />
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={() => {
                const dates = assigned.map(({ date }) => date);
                save({ type: "remove", days: assigned.map(({ date }) => ({ date })) }, `Conductors removed: ${describe(dates)}.`);
              }}
            >
              <Trash2 data-icon="inline-start" aria-hidden />
              {pending ? "Removing…" : "Remove conductors"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

type FormProps<Day> = {
  days: TrainDay[];
  members: Member[];
  pending: boolean;
  onSubmit: (days: Day[]) => void;
};

// These forms are mounted only while their dialog is open, so they start from saved data.

/** One picker per day, for up to two members. */
function SetForm({
  dates,
  days,
  members,
  pending,
  onSubmit,
}: FormProps<TrainAssignment> & { dates: string[] }) {
  const [picked, setPicked] = useState<Record<string, Member[]>>(() =>
    Object.fromEntries(
      dates.map((date) => {
        const conductors = days.find((day) => day.date === date)?.conductors ?? [];
        return [
          date,
          conductors.flatMap(({ memberId }) => members.find(({ id }) => id === memberId) ?? []),
        ];
      }),
    ),
  );
  const [showMissing, setShowMissing] = useState(false);
  const first = picked[dates[0]] ?? [];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (dates.some((date) => picked[date].length === 0)) setShowMissing(true);
    else onSubmit(dates.map((date) => ({ date, memberIds: picked[date].map(({ id }) => id) })));
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
      <Fields>
        {dates.map((date) => {
          const id = `train-member-${date}`;
          const missing = showMissing && picked[date].length === 0;
          return (
            <div key={date} className="flex flex-col gap-2">
              <Label htmlFor={id}>{describe([date])}</Label>
              <MembersCombobox
                id={id}
                members={members}
                value={picked[date]}
                onChange={(next) => setPicked((prev) => ({ ...prev, [date]: next }))}
                max={MAX_CONDUCTORS}
                invalid={missing}
                describedBy={missing ? `${id}-error` : undefined}
              />
              <FieldError
                id={`${id}-error`}
                message={missing ? "Choose a member from the list." : undefined}
              />
            </div>
          );
        })}
      </Fields>
      {dates.length > 1 && (
        <Button
          variant="outline"
          disabled={first.length === 0}
          onClick={() => setPicked(Object.fromEntries(dates.map((date) => [date, first])))}
          className="self-start"
        >
          <CopyCheck data-icon="inline-start" aria-hidden />
          Use first day for all
        </Button>
      )}
      <FormFooter icon={TrainFront} label="Set conductors" pending={pending} />
    </form>
  );
}

/** One picker per conductor. A day needs at least one pass; the rest kept the role. */
function PassForm({ days, members, pending, onSubmit }: FormProps<TrainPass>) {
  const [picked, setPicked] = useState<TrainPass[]>(() =>
    days.map(({ date, conductors }) => ({
      date,
      passes: conductors.map(({ memberId, passedTo }) => ({ from: memberId, to: passedTo })),
    })),
  );
  const [showMissing, setShowMissing] = useState(false);
  const find = (id: string | null) => members.find((member) => member.id === id) ?? null;
  const isMissing = ({ passes }: TrainPass) => passes.every(({ to }) => to === null);

  const pick = (date: string, from: string, to: string | null) =>
    setPicked((prev) =>
      prev.map((day) =>
        day.date === date
          ? {
              date,
              passes: day.passes.map((pass) => (pass.from === from ? { from, to } : pass)),
            }
          : day,
      ),
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (picked.some(isMissing)) setShowMissing(true);
    else onSubmit(picked);
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
      <Fields>
        {picked.map((day) => {
          const { date, passes } = day;
          const missing = showMissing && isMissing(day);
          const errorId = `train-pass-${date}-error`;
          return (
            <div key={date} className="flex flex-col gap-2">
              {passes.map(({ from, to }) => {
                const id = `train-pass-${date}-${from}`;
                // Nobody can hold the role twice on a day.
                const taken = passes.flatMap((pass) =>
                  pass.from === from ? [from] : [pass.from, pass.to],
                );
                return (
                  <div key={from} className="flex flex-col gap-2">
                    <Label htmlFor={id} className="flex-wrap leading-5">
                      {describe([date])}
                      <span className="min-w-0 font-normal wrap-anywhere text-muted-foreground">
                        from {find(from)?.name ?? "unknown member"}
                      </span>
                    </Label>
                    <MemberCombobox
                      id={id}
                      members={members.filter((member) => !taken.includes(member.id))}
                      value={find(to)}
                      onChange={(member) => pick(date, from, member?.id ?? null)}
                      clearable
                      invalid={missing}
                      describedBy={missing ? errorId : undefined}
                    />
                  </div>
                );
              })}
              <FieldError
                id={errorId}
                message={missing ? "Choose a member from the list." : undefined}
              />
            </div>
          );
        })}
      </Fields>
      <FormFooter icon={ArrowRight} label="Mark as passed" pending={pending} />
    </form>
  );
}

/** Which conductor of each day takes part. Only days with two conductors need a choice. */
function SwapForm({ days, members, pending, onSubmit }: FormProps<TrainSpot>) {
  const [spots, setSpots] = useState<TrainSpot[]>(() =>
    days.map(({ date, conductors }) => ({ date, memberId: conductors[0].memberId })),
  );
  const nameOf = (id: string) => members.find((member) => member.id === id)?.name ?? "Unknown member";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(spots);
  };

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
      {days.map(({ date, conductors }, index) => {
        const id = `train-swap-${date}`;
        const items = conductors.map(({ memberId }) => ({
          value: memberId,
          label: nameOf(memberId),
        }));
        if (items.length === 1)
          return (
            <div key={date} className="flex flex-col gap-2">
              <p className="font-medium">{describe([date])}</p>
              <p className="text-base wrap-anywhere">{items[0].label}</p>
            </div>
          );
        return (
          <div key={date} className="flex flex-col gap-2">
            <Label htmlFor={id}>{describe([date])}</Label>
            <Select
              items={items}
              value={spots[index].memberId}
              onValueChange={(memberId) =>
                memberId &&
                setSpots((prev) =>
                  prev.map((spot) => (spot.date === date ? { date, memberId } : spot)),
                )
              }
            >
              <SelectTrigger id={id} className="w-full min-w-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        );
      })}
      <FormFooter icon={ArrowLeftRight} label="Swap days" pending={pending} />
    </form>
  );
}

function Fields({ children }: { children: ReactNode }) {
  // The negative margin leaves room for focus rings, which scrolling would cut off.
  return (
    <div className="-mx-1 flex max-h-[50dvh] flex-col gap-4 overflow-y-auto p-1">{children}</div>
  );
}

function FormFooter({
  icon: Icon,
  label,
  pending,
}: {
  icon: typeof TrainFront;
  label: string;
  pending: boolean;
}) {
  return (
    <DialogFooter>
      <DialogClose render={<Button variant="outline" />}>
        <X data-icon="inline-start" aria-hidden />
        Cancel
      </DialogClose>
      <Button type="submit" disabled={pending}>
        <Icon data-icon="inline-start" aria-hidden />
        {pending ? "Saving…" : label}
      </Button>
    </DialogFooter>
  );
}
