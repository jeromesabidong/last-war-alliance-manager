"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { MemberCombobox } from "@/components/member-combobox";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import type { Member } from "@/data/members";
import type { TrainDay } from "@/data/train-days";
import { formatDay, formatRelativeDay } from "@/lib/calendar";
import { trainHref } from "@/lib/train";

/** Lists the days the searched member kept or received the conductor role, in any month. */
export function ConductorSearch({
  month,
  today,
  members,
  searched,
  days,
}: {
  month: string;
  today: string;
  members: Member[];
  searched: Member | null;
  /** The searched member's days, latest first. */
  days: TrainDay[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(searched);

  const nameOf = (id: string) => members.find((member) => member.id === id)?.name ?? "unknown member";
  // The conductor who passed the day to the searched member, or undefined if they were assigned.
  const giver = ({ conductors }: TrainDay) =>
    conductors.find(({ passedTo }) => passedTo === searched?.id)?.memberId;
  const received = days.filter(giver).length;
  const assigned = days.length - received;

  const search = (member: Member | null) =>
    startTransition(() => {
      setShown(member);
      router.replace(trainHref({ month, member: member?.id }), { scroll: false });
    });

  return (
    <section aria-label="Conductor search" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="conductor-search">Search conductor</Label>
        <MemberCombobox
          id="conductor-search"
          members={members}
          value={shown}
          onChange={search}
          clearable
        />
      </div>
      <p role="status" className="wrap-anywhere text-muted-foreground">
        {pending
          ? "Searching…"
          : !searched
            ? "Choose a member to see the days they were assigned or received the train."
            : days.length === 0
              ? `${searched.name} has no conductor days yet.`
              : `${searched.name}: assigned ${assigned} ${assigned === 1 ? "day" : "days"}, received ${received}`}
      </p>
      {!pending && days.length > 0 && (
        <ul className="max-h-120 divide-y overflow-y-auto border-y">
          {days.map((day) => ({ date: day.date, from: giver(day) })).map(({ date, from }) => (
            <li key={date} className="flex items-center gap-2">
              <Link
                href={trainHref({ month: date.slice(0, 7), member: searched?.id })}
                scroll={false}
                className="flex min-h-11 min-w-0 flex-1 flex-col justify-center py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <span className="tabular-nums">
                  {formatDay(date, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                {/* The badge already says so for today. */}
                {date !== today && (
                  <span className="text-sm text-muted-foreground first-letter:uppercase">
                    {formatRelativeDay(date, today)}
                  </span>
                )}
                {from && (
                  <span className="text-sm wrap-anywhere text-muted-foreground">
                    Passed from {nameOf(from)}
                  </span>
                )}
              </Link>
              <span className="flex shrink-0 flex-col items-end gap-1 py-2">
                {date === today && <Badge variant="now">Today</Badge>}
                <Badge variant="outline">{from ? "Received" : "Assigned"}</Badge>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
