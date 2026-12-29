import { ArrowLeftRight, ArrowRight, Info, Trash2, TrainFront, Undo2, X } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { buttonVariants } from "@/components/ui/button";
import { MAX_CONDUCTORS, MAX_TRAIN_DAYS } from "@/lib/train";
import { cn } from "@/lib/utils";

// Names, icons and variants match the buttons in train-actions.tsx.
const ACTIONS = [
  {
    name: "Set conductors",
    icon: TrainFront,
    variant: "default",
    text: `Choose up to ${MAX_CONDUCTORS} members for each selected day.`,
  },
  {
    name: "Mark as passed",
    icon: ArrowRight,
    variant: "outline",
    text: "Record who a conductor gave the role to. Every selected day needs a conductor.",
  },
  {
    name: "Swap days",
    icon: ArrowLeftRight,
    variant: "outline",
    text: "Two conductors trade days. Select exactly two days that have a conductor.",
  },
  {
    name: "Undo pass",
    icon: Undo2,
    variant: "outline",
    text: "Give the role back to the original conductors. Select a day that was passed.",
  },
  {
    name: "Remove conductors",
    icon: Trash2,
    variant: "destructive",
    text: "Clear everyone from the selected days. Select a day that has a conductor.",
  },
  {
    name: "Clear selection",
    icon: X,
    variant: "ghost",
    text: "Deselect every day. Nothing is changed.",
  },
] as const;

export function HowToUse() {
  return (
    <Accordion className="mb-8 max-w-7xl rounded-xl border bg-card px-4">
      <AccordionItem value="how-to-use">
        <AccordionTrigger className="min-h-16 items-center gap-3">
          <Info className="size-5 shrink-0 text-primary" aria-hidden />
          <span className="flex min-w-0 flex-col">
            <span className="text-base font-semibold">How to use</span>
            <span className="text-sm font-normal text-muted-foreground">
              What each button does and which days to select
            </span>
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <p className="max-w-prose text-base">
            Select up to {MAX_TRAIN_DAYS} days in the calendar, then choose an action below it.
            Actions that do not fit the selected days are disabled.
          </p>
          <dl className="mt-4 grid gap-x-8 gap-y-6 text-base sm:grid-cols-2 xl:grid-cols-3">
            {ACTIONS.map(({ name, icon: Icon, variant, text }) => (
              <div key={name} className="flex flex-col items-start gap-2">
                {/* A picture of the button, not a control. */}
                <dt className={cn(buttonVariants({ variant }), "pointer-events-none")}>
                  <Icon data-icon="inline-start" aria-hidden />
                  {name}
                </dt>
                <dd className="text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
