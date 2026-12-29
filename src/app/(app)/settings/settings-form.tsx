"use client";

import { Save } from "lucide-react";
import { useActionState } from "react";
import { FieldError } from "@/components/field-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showToast } from "@/lib/toast";
import { updateSettings, type SettingsFormState } from "./actions";

export function SettingsForm({ initialValues }: { initialValues: SettingsFormState["values"] }) {
  const [state, action, pending] = useActionState(
    async (prev: SettingsFormState, formData: FormData) => {
      const next = await updateSettings(prev, formData);
      if (next.saved) showToast("Settings saved.");
      if (next.errors?.form) showToast(next.errors.form, "error");
      return next;
    },
    { values: initialValues },
  );
  const { values, errors } = state;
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
      <Button type="submit" disabled={pending} className="self-start">
        <Save data-icon="inline-start" aria-hidden />
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
