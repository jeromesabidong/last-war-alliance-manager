"use client";

import { Pencil, Plus, Save, X } from "lucide-react";
import { useActionState, useState } from "react";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Tracker } from "@/data/trackers";
import { showToast } from "@/lib/toast";
import {
  KIND_DETAILS,
  MAX_TRACKER_NAME,
  TRACKER_ICONS,
  TRACKER_KINDS,
  isAutomatic,
  type TrackerIconName,
  type TrackerKind,
  type TrackerType,
} from "@/lib/trackers";
import { saveTracker, type TrackerFormState } from "./actions";
import { IconField } from "./icon-field";

const KIND_ITEMS = TRACKER_KINDS.map((kind) => ({ value: kind, label: KIND_DETAILS[kind].label }));
const TYPE_ITEMS: { value: TrackerType; label: string }[] = [
  { value: "count", label: "Count, up or down" },
  { value: "date", label: "Date, one or more days" },
];

/** Edits the given tracker, or adds a new one. */
export function TrackerDialog({ tracker }: { tracker?: Tracker }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {tracker ? (
        <DialogTrigger render={<Button variant="outline" />}>
          <Pencil data-icon="inline-start" aria-hidden />
          Edit tracker
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <Plus data-icon="inline-start" aria-hidden />
          Add tracker
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{tracker ? "Edit tracker" : "Add tracker"}</DialogTitle>
        </DialogHeader>
        <TrackerForm tracker={tracker} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it always starts from the saved details.
function TrackerForm({ tracker, onSaved }: { tracker?: Tracker; onSaved: () => void }) {
  // Controlled, so they survive the form reset when the server rejects the name.
  const [kind, setKind] = useState<TrackerKind>(tracker?.kind ?? "positive");
  const [icon, setIcon] = useState<TrackerIconName>(tracker?.icon ?? TRACKER_ICONS[0]);
  const [type, setType] = useState<TrackerType>("count");
  const [{ name, errors }, action, pending] = useActionState(
    async (prev: TrackerFormState, formData: FormData) => {
      const next = await saveTracker(prev, formData);
      if (next.saved) {
        showToast(`${tracker ? "Changes saved" : "Tracker added"}: ${next.name}.`);
        onSaved();
      }
      if (next.errors?.form) showToast(next.errors.form, "error");
      return next;
    },
    { name: tracker?.name ?? "" },
  );

  return (
    <form action={action} noValidate className="flex min-w-0 flex-col gap-4">
      {tracker && <input type="hidden" name="id" value={tracker.id} />}
      <div className="flex flex-col gap-2">
        <Label htmlFor="tracker-name">Name</Label>
        <Input
          id="tracker-name"
          name="name"
          defaultValue={name}
          maxLength={MAX_TRACKER_NAME}
          autoComplete="off"
          required
          aria-invalid={errors?.name ? true : undefined}
          aria-describedby={errors?.name ? "tracker-name-error" : undefined}
        />
        <FieldError id="tracker-name-error" message={errors?.name} />
      </div>
      {tracker && isAutomatic(tracker) ? (
        <input type="hidden" name="kind" value={kind} />
      ) : (
        <SelectField label="Kind" name="kind" items={KIND_ITEMS} value={kind} onChange={setKind} />
      )}
      {/* Fixed once added, because members then have a count or dates. */}
      {!tracker && (
        <SelectField
          label="What to record"
          name="type"
          items={TYPE_ITEMS}
          value={type}
          onChange={setType}
        />
      )}
      <IconField value={icon} onChange={setIcon} />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {tracker ? (
            <Save data-icon="inline-start" aria-hidden />
          ) : (
            <Plus data-icon="inline-start" aria-hidden />
          )}
          {tracker ? (pending ? "Saving…" : "Save changes") : pending ? "Adding…" : "Add tracker"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function SelectField<Value extends string>({
  label,
  name,
  items,
  value,
  onChange,
}: {
  label: string;
  name: string;
  items: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const id = `tracker-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        name={name}
        items={items}
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger id={id} className="w-full">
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
}
