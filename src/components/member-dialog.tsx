"use client";

import { Pencil, Save, UserPlus, X } from "lucide-react";
import { useActionState, useState } from "react";
import { saveMember, type MemberFormState } from "@/app/(app)/members/actions";
import { FieldError } from "@/components/field-error";
import { RoleField } from "@/components/role-field";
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
import type { Member } from "@/data/members";
import type { Role } from "@/lib/roles";
import { showToast } from "@/lib/toast";

/** Edits the given member, or adds a new one. */
export function MemberDialog({ member }: { member?: Member }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {member ? (
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${member.name}`}
              className="text-muted-foreground"
            />
          }
        >
          <Pencil aria-hidden />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <UserPlus data-icon="inline-start" aria-hidden />
          Add member
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{member ? "Edit member" : "Add member"}</DialogTitle>
        </DialogHeader>
        <MemberForm member={member} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

// Mounted only while the dialog is open, so it always starts from the saved details.
function MemberForm({ member, onSaved }: { member?: Member; onSaved: () => void }) {
  const [role, setRole] = useState<Role>(member?.role ?? "R1");
  const [{ name, errors }, action, pending] = useActionState(
    async (prev: MemberFormState, formData: FormData) => {
      const next = await saveMember(prev, formData);
      if (next.saved) {
        if (!member) showToast(`Member added: ${next.name}, ${role}.`);
        else if (role === "R5" && member.role !== "R5") showToast(`${next.name} promoted to R5.`);
        else showToast(`Changes saved: ${next.name}, ${role}.`);
        onSaved();
      }
      if (next.errors?.form) showToast(next.errors.form, "error");
      return next;
    },
    { name: member?.name ?? "" },
  );

  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      {member && <input type="hidden" name="id" value={member.id} />}
      <div className="flex flex-col gap-2">
        <Label htmlFor="member-name">Name</Label>
        <Input
          id="member-name"
          name="name"
          defaultValue={name}
          maxLength={50}
          autoComplete="off"
          required
          aria-invalid={errors?.name ? true : undefined}
          aria-describedby={errors?.name ? "member-name-error" : undefined}
        />
        <FieldError id="member-name-error" message={errors?.name} />
      </div>
      <RoleField id="member-role" value={role} onChange={setRole} />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>
          <X data-icon="inline-start" aria-hidden />
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {member ? (
            <Save data-icon="inline-start" aria-hidden />
          ) : (
            <UserPlus data-icon="inline-start" aria-hidden />
          )}
          {member ? (pending ? "Saving…" : "Save changes") : pending ? "Adding…" : "Add member"}
        </Button>
      </DialogFooter>
    </form>
  );
}
