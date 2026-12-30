"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { RemoveTracker } from "@/components/remove-tracker";
import { TrackerDates } from "@/components/tracker-dates";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { Member } from "@/data/members";
import type { Tracker, TrackerRecord } from "@/data/trackers";
import { countOf, isAutomatic } from "@/lib/trackers";
import { cn } from "@/lib/utils";

/**
 * What each member has in this tracker. A count links to the member's own page, where it can be
 * changed. Days open below the member, with the same link.
 */
export function MemberRecords({
  tracker,
  rows,
  today,
}: {
  tracker: Tracker;
  rows: { member: Member; record: TrackerRecord }[];
  today: string;
}) {
  if (tracker.type === "count")
    return (
      <ul className="divide-y border-y">
        {rows.map(({ member, record }) => (
          <li key={member.id} className="flex items-center gap-2 py-1">
            <Link
              href={`/members/${member.id}`}
              className="flex min-h-11 min-w-0 flex-1 items-center py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
            >
              <Summary member={member} value={String(record.count)} />
            </Link>
            <RemoveTracker member={member} tracker={tracker} iconOnly />
          </li>
        ))}
      </ul>
    );
  return (
    <Accordion multiple className="border-y">
      {rows.map(({ member, record }) => (
        <AccordionItem key={member.id} value={member.id}>
          <AccordionTrigger className="min-h-11 items-center gap-2">
            <Summary member={member} value={countOf(record.dates.length, "day")} />
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-4">
            <TrackerDates member={member} tracker={tracker} dates={record.dates} today={today} />
            <div className="flex flex-wrap gap-2">
              {/* The accordion underlines links in its content, which this button should not have. */}
              <Link
                href={`/members/${member.id}`}
                className={cn(buttonVariants({ variant: "outline" }), "no-underline!")}
              >
                <ArrowRight data-icon="inline-start" aria-hidden />
                Open member<span className="sr-only">: {member.name}</span>
              </Link>
              {!isAutomatic(tracker) && <RemoveTracker member={member} tracker={tracker} />}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function Summary({ member, value }: { member: Member; value: string }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <span className="min-w-0 wrap-anywhere">{member.name}</span>
      <Badge variant="outline">{member.role}</Badge>
      <span className="ml-auto shrink-0 font-bold tabular-nums">{value}</span>
    </span>
  );
}
