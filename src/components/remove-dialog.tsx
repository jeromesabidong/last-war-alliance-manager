"use client";

import { Trash2, X } from "lucide-react";
import { useState, useTransition, type ReactElement, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { showToast } from "@/lib/toast";

/** Confirms a removal, runs it and reports the result. */
export function RemoveDialog({
  trigger,
  children,
  title,
  description,
  label,
  message,
  remove,
  onRemoved,
}: {
  /** The button that opens the dialog, with `children` as its content. */
  trigger: ReactElement;
  children: ReactNode;
  title: string;
  description: string;
  label: string;
  message: string;
  remove: () => Promise<{ error?: string }>;
  onRemoved?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      let error: string | undefined;
      try {
        ({ error } = await remove());
      } catch (cause) {
        console.error("Removing failed", cause);
        error = "Nothing removed. Check your connection and try again.";
      }
      showToast(error ?? message, error ? "error" : "success");
      if (error) return;
      startTransition(() => {
        setOpen(false);
        onRemoved?.();
      });
    });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger}>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="wrap-anywhere">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <X data-icon="inline-start" aria-hidden />
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={pending} onClick={confirm}>
            <Trash2 data-icon="inline-start" aria-hidden />
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
