"use client";

import { ArrowLeftRight, ArrowRight, Info, Trash2, TrainFront, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MAX_CONDUCTORS, MAX_TRAIN_DAYS } from "@/lib/train";

// Names and icons match the buttons in train-actions.tsx.
const ACTIONS = [
  {
    name: "Set conductors",
    icon: TrainFront,
    text: `Choose up to ${MAX_CONDUCTORS} members for each selected day.`,
  },
  {
    name: "Mark as passed",
    icon: ArrowRight,
    text: "Record who a conductor gave the role to. Every selected day needs a conductor.",
  },
  {
    name: "Swap days",
    icon: ArrowLeftRight,
    text: "Two conductors trade days. Select exactly two days that have a conductor.",
  },
  {
    name: "Undo pass",
    icon: Undo2,
    text: "Give the role back to the original conductors. Select a day that was passed.",
  },
  {
    name: "Remove conductors",
    icon: Trash2,
    text: "Clear everyone from the selected days. Select a day that has a conductor.",
  },
  {
    name: "Clear selection",
    icon: X,
    text: "Deselect every day. Nothing is changed.",
  },
] as const;

export function HowToUse() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        <Info data-icon="inline-start" aria-hidden />
        How to use
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>How to use the train calendar</DialogTitle>
          <DialogDescription>
            Select up to {MAX_TRAIN_DAYS} days in the calendar, then choose an action below it.
            Actions that do not fit the selected days are disabled.
          </DialogDescription>
        </DialogHeader>
        <dl className="grid gap-x-8 gap-y-4 text-base sm:grid-cols-2">
          {ACTIONS.map(({ name, icon: Icon, text }) => (
            <div key={name}>
              <dt className="flex items-center gap-2 font-medium">
                <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                {name}
              </dt>
              <dd className="mt-1 text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
