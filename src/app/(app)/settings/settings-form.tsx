"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateSettings, type SettingsFormState } from "./actions";

export function SettingsForm({ initialValues }: { initialValues: SettingsFormState["values"] }) {
  const [state, action, pending] = useActionState(updateSettings, { values: initialValues });
  const { values, errors, saved } = state;
  return (
    <form action={action} noValidate className="flex max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="allianceName">Alliance name</Label>
        <Input
          id="allianceName"
          name="allianceName"
          defaultValue={values.allianceName}
          maxLength={50}
          autoComplete="off"
          required
          aria-invalid={errors?.allianceName ? true : undefined}
          aria-describedby={errors?.allianceName ? "allianceName-error" : undefined}
        />
        <FieldError id="allianceName-error" message={errors?.allianceName} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="serverNumber">Server number</Label>
        <Input
          id="serverNumber"
          name="serverNumber"
          defaultValue={values.serverNumber}
          inputMode="numeric"
          maxLength={5}
          autoComplete="off"
          required
          className="tabular-nums"
          aria-invalid={errors?.serverNumber ? true : undefined}
          aria-describedby={errors?.serverNumber ? "serverNumber-error" : undefined}
        />
        <FieldError id="serverNumber-error" message={errors?.serverNumber} />
      </div>
      <div className="flex flex-col gap-2">
        <Button type="submit" disabled={pending} className="self-start">
          {pending ? "Saving…" : "Save settings"}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {saved && !pending && "Settings saved."}
        </p>
        <FieldError id="form-error" message={errors?.form} />
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}
