"use client";

import { X } from "lucide-react";
import { useTrackerChange } from "@/app/(app)/members/[id]/use-tracker-change";
import { showDay } from "@/components/tracker-log";
import { Button } from "@/components/ui/button";
import type { Member } from "@/data/members";
import type { Tracker } from "@/data/trackers";
import { formatRelativeDay } from "@/lib/calendar";
import { isAutomatic } from "@/lib/trackers";

/** The days a member has in a date tracker, latest first. Each can be removed, unless the tracker is automatic. */
export function TrackerDates({
  member,
  tracker,
  dates,
  today,
}: {
  member: Member;
  tracker: Tracker;
  dates: string[];
  today: string;
}) {
  const { pending, save } = useTrackerChange(member.id);
  return (
    <section>
      <h3 className="font-semibold">Dates</h3>
      {dates.length === 0 ? (
        <span className="text-muted-foreground">No dates logged.</span>
      ) : (
        <ul className="max-h-72 divide-y overflow-y-auto">
          {dates.map((date) => (
            <li key={date} className="flex items-center gap-2 py-1">
              <span className="min-w-0 flex-1 tabular-nums">
                {showDay(date)}{" "}
                <span className="text-muted-foreground">({formatRelativeDay(date, today)})</span>
              </span>
              {!isAutomatic(tracker) && (
                <Button
                  variant="ghost"
                  disabled={pending}
                  onClick={() =>
                    save(
                      { type: "date", trackerId: tracker.id, date, on: false },
                      `Date removed: ${member.name}, ${showDay(date)}.`,
                    )
                  }
                >
                  <X data-icon="inline-start" aria-hidden />
                  Remove<span className="sr-only"> {showDay(date)}</span>
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
