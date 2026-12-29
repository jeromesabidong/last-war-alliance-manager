"use client";

import { PiggyBank, Undo2 } from "lucide-react";
import { useActionState } from "react";
import { updateSaveWeek, type SaveWeekState } from "@/app/(app)/actions";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { serverWeek } from "@/lib/time";
import { showToast } from "@/lib/toast";

export function SaveWeekForm({
  saveWeek,
  loadedWeek,
}: {
  saveWeek: string | null;
  /** The server week when the page was rendered, used until the clock starts. */
  loadedWeek: string;
}) {
  const now = useNow();
  const [, action, pending] = useActionState(async (prev: SaveWeekState, formData: FormData) => {
    const next = await updateSaveWeek(prev, formData);
    if (next.error) showToast(next.error, "error");
    return next;
  }, {});

  // Follows the clock, so an open page goes back to unset when a new week starts.
  const week = now ? serverWeek(now) : loadedWeek;
  const isSaveWeek = saveWeek === week;

  return (
    <form action={action}>
      <p role="status" className="text-title font-bold text-balance">
        {isSaveWeek ? "Yes - Let's Save Up" : "Go All Out!"}
      </p>
      <p className="text-muted-foreground tabular-nums">{weekRange(week)}</p>
      <input type="hidden" name="saveWeek" value={isSaveWeek ? "" : "yes"} />
      <Button type="submit" variant="outline" disabled={pending} className="mt-4">
        {isSaveWeek ? (
          <Undo2 data-icon="inline-start" aria-hidden />
        ) : (
          <PiggyBank data-icon="inline-start" aria-hidden />
        )}
        {pending ? "Saving…" : isSaveWeek ? "Unset save week" : "Set save week"}
      </Button>
    </form>
  );
}

function weekRange(week: string) {
  // A fixed locale, because the server renders this too and must match the browser.
  const format = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
  const monday = new Date(week);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return `${format.format(monday)} – ${format.format(sunday)}`;
}
