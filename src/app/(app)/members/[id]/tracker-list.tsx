"use client";

import { RemoveTracker } from "@/components/remove-tracker";
import { TrackerDates } from "@/components/tracker-dates";
import { TrackerIcon } from "@/components/tracker-icon";
import { TrackerLog } from "@/components/tracker-log";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Member } from "@/data/members";
import type { Tracker, TrackerRecord } from "@/data/trackers";
import { countOf, isAutomatic } from "@/lib/trackers";
import { CountControl } from "./count-control";
import { DateDialog } from "./date-dialog";

/** A member's trackers with their controls. Each opens to show its dates and log. */
export function TrackerList({
  member,
  rows,
  today,
}: {
  member: Member;
  rows: { tracker: Tracker; record: TrackerRecord }[];
  today: string;
}) {
  return (
    <Accordion multiple className="border-y">
      {rows.map(({ tracker, record }) => (
        <AccordionItem key={tracker.id} value={tracker.id}>
          <div className="flex items-center gap-2 py-1">
            <div className="min-w-0 flex-1">
              <AccordionTrigger className="min-h-11 min-w-0 items-center gap-2 md:min-h-9">
                <span className="flex min-w-0 items-center gap-2">
                  <TrackerIcon name={tracker.icon} />
                  <span className="min-w-0 wrap-anywhere">{tracker.name}</span>
                </span>
              </AccordionTrigger>
            </div>
            {/* One width for every kind of control, so the arrows line up. */}
            <div className="flex shrink-0 items-center justify-end gap-2 md:w-44">
              {tracker.type === "count" ? (
                <CountControl memberId={member.id} tracker={tracker} count={record.count} />
              ) : (
                <>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {countOf(record.dates.length, "day")}
                  </span>
                  {!isAutomatic(tracker) && (
                    <DateDialog
                      memberId={member.id}
                      tracker={tracker}
                      dates={record.dates}
                      today={today}
                    />
                  )}
                </>
              )}
            </div>
          </div>
          <AccordionContent className="flex flex-col gap-4">
            {tracker.type === "date" && (
              <TrackerDates member={member} tracker={tracker} dates={record.dates} today={today} />
            )}
            <section>
              <h3 className="font-semibold">Log (server time)</h3>
              <TrackerLog changes={record.log} />
            </section>
            {isAutomatic(tracker) ? (
              <p className="text-muted-foreground">Follows the train calendar.</p>
            ) : (
              <RemoveTracker member={member} tracker={tracker} />
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
