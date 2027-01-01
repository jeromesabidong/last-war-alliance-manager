"use client";

import { Upload, X } from "lucide-react";
import { useActionState, useState } from "react";
import { importMembers, type ImportState } from "@/app/(app)/members/actions";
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
import { CSV_TOO_LARGE, MAX_CSV_BYTES } from "@/lib/member-csv";
import { showToast } from "@/lib/toast";

const MAX_ERRORS_SHOWN = 5;

export function ImportMembersDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <Upload data-icon="inline-start" aria-hidden />
        Import members
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import members</DialogTitle>
          <DialogDescription>
            Put one member on each line: name, then role from R1 to R5. Members already on the
            roster stay as they are.
          </DialogDescription>
        </DialogHeader>
        <ImportForm onImported={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so old errors are gone when it opens again.
function ImportForm({ onImported }: { onImported: () => void }) {
  const [{ errors = [] }, action, pending] = useActionState(
    async (_prev: ImportState, formData: FormData): Promise<ImportState> => {
      const file = formData.get("file");
      // Next.js rejects a very large upload before the action can explain why.
      if (file instanceof File && file.size > MAX_CSV_BYTES) return { errors: [CSV_TOO_LARGE] };

      const next = await importMembers(formData);
      if (next.result) {
        const { added, skipped } = next.result;
        showToast(
          `Members imported: ${added}.` + (skipped ? ` Already on the roster: ${skipped}.` : ""),
        );
        onImported();
      }
      return next;
    },
    {},
  );
  const hidden = errors.length - MAX_ERRORS_SHOWN;

  return (
    <form action={action} noValidate className="flex min-w-0 flex-col gap-4">
      <pre className="rounded-md bg-muted px-3 py-2 font-sans">
        {"name,role\nAce,R4\nBig Boss,R1"}
      </pre>
      <div className="flex flex-col gap-2">
        <Label htmlFor="members-file">CSV file</Label>
        <Input
          id="members-file"
          name="file"
          type="file"
          accept=".csv,text/csv"
          required
          className="py-2 md:py-1"
          aria-invalid={errors.length > 0 ? true : undefined}
          aria-describedby={errors.length > 0 ? "members-file-errors" : undefined}
        />
        {errors.length > 0 && (
          <div
            id="members-file-errors"
            role="alert"
            className="flex flex-col gap-1 text-sm wrap-anywhere text-destructive"
          >
            {errors.slice(0, MAX_ERRORS_SHOWN).map((error) => (
              <p key={error}>{error}</p>
            ))}
            {hidden > 0 && (
              <p>
                {hidden} more {hidden === 1 ? "line needs" : "lines need"} fixing.
              </p>
            )}
          </div>
        )}
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          <Upload data-icon="inline-start" aria-hidden />
          {pending ? "Importing…" : "Import members"}
        </Button>
      </DialogFooter>
    </form>
  );
}
