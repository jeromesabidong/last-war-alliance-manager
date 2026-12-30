"use client";

import { Pencil, Save, X } from "lucide-react";
import { useActionState, useEffect, useRef, useState, type ComponentProps } from "react";
import { FieldError } from "@/components/field-error";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_NAME,
  MAX_TEXT,
  toDuelDayValues,
  type DuelDay,
  type DuelDayValues,
} from "@/lib/alliance-duel";
import { showToast } from "@/lib/toast";
import { saveDuelDay, type DuelDayFormState } from "./actions";

export function DuelDayDialog({ day }: { day: DuelDay }) {
  const [open, setOpen] = useState(false);
  return (
    // A stray tap outside must not throw away a long edit.
    <Dialog open={open} onOpenChange={setOpen} disablePointerDismissal>
      <DialogTrigger render={<Button variant="ghost" />}>
        <Pencil data-icon="inline-start" aria-hidden />
        Edit<span className="sr-only"> {day.weekday}</span>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit {day.weekday}</DialogTitle>
          <DialogDescription>
            In the lists, put each item on its own line. Anything left empty is hidden on the
            dashboard.
          </DialogDescription>
        </DialogHeader>
        <DuelDayForm day={day} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it always starts from the saved details.
function DuelDayForm({ day, onSaved }: { day: DuelDay; onSaved: () => void }) {
  const [{ values, errors }, action, pending] = useActionState(
    async (prev: DuelDayFormState, formData: FormData) => {
      const next = await saveDuelDay(prev, formData);
      if (next.saved) {
        showToast(`Changes saved: ${day.weekday}.`);
        onSaved();
      }
      if (next.errors?.form) showToast(next.errors.form, "error");
      return next;
    },
    { values: toDuelDayValues(day) },
  );
  const form = useRef<HTMLFormElement>(null);
  // The form is taller than the dialog, so bring the first error into view.
  useEffect(() => {
    if (errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  const field = (name: keyof DuelDayValues) => ({
    name,
    defaultValue: values[name],
    error: errors?.[name],
  });

  return (
    <form ref={form} action={action} noValidate className="flex min-w-0 flex-col gap-4">
      <input type="hidden" name="weekday" value={day.weekday} />
      <Field {...field("theme")} label="Theme" maxLength={MAX_NAME} required />
      <Field {...field("warning")} label="Warning" maxLength={MAX_TEXT} multiline />
      <Field {...field("points")} label="Earns points" multiline />
      <Field {...field("prepare")} label="Prepare" multiline />
      <Field {...field("steps")} label="On the day" multiline />
      <fieldset>
        <legend className="text-base font-semibold">Best time</legend>
        <p className="mb-4 text-muted-foreground">
          The matching Arms Race event. Hours are in server time, from 0 to 24.
        </p>
        <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-4">
          <div className="col-span-2">
            <Field {...field("event")} label="Arms Race event" maxLength={MAX_NAME} />
          </div>
          <Field {...field("startHour")} label="Start hour" maxLength={2} inputMode="numeric" />
          <Field {...field("endHour")} label="End hour" maxLength={2} inputMode="numeric" />
        </div>
      </fieldset>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          <Save data-icon="inline-start" aria-hidden />
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function Field({
  name,
  label,
  error,
  multiline,
  ...props
}: {
  name: string;
  label: string;
  error?: string;
  multiline?: boolean;
} & Pick<
  ComponentProps<"input">,
  "defaultValue" | "maxLength" | "required" | "inputMode"
>) {
  const id = `duel-${name}`;
  const control = {
    ...props,
    id,
    name,
    autoComplete: "off",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? <Textarea {...control} /> : <Input {...control} />}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
