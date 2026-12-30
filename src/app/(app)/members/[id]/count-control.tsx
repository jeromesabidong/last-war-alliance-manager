"use client";

import { Minus, Plus } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { Tracker } from "@/data/trackers";
import { showToast } from "@/lib/toast";
import { saveTrackerChange } from "./use-tracker-change";

/** Takes away or adds one. The new count shows at once, so it can be tapped several times. */
export function CountControl({
  memberId,
  tracker,
  count,
}: {
  memberId: string;
  tracker: Tracker;
  count: number;
}) {
  const [shown, addShown] = useOptimistic(count, (current, change: number) => current + change);
  const [, startTransition] = useTransition();

  const change = (by: 1 | -1) =>
    startTransition(async () => {
      addShown(by);
      const { error } = await saveTrackerChange(memberId, {
        type: "count",
        trackerId: tracker.id,
        change: by,
      });
      // The number itself shows success.
      if (error) showToast(error, "error");
    });

  return (
    <div role="group" aria-label={`Count for ${tracker.name}`} className="flex shrink-0 items-center">
      <Button
        variant="outline"
        size="icon"
        aria-label="Take away 1"
        disabled={shown === 0}
        focusableWhenDisabled
        className="data-disabled:opacity-50"
        onClick={() => change(-1)}
      >
        <Minus aria-hidden />
      </Button>
      <output className="min-w-11 px-1 text-center text-base font-semibold tabular-nums">{shown}</output>
      <Button variant="outline" size="icon" aria-label="Add 1" onClick={() => change(1)}>
        <Plus aria-hidden />
      </Button>
    </div>
  );
}
