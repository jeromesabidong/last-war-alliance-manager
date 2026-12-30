"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { ArrowRight, CalendarDays, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { DayLine } from "@/components/day-line";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useNow } from "@/hooks/use-now";
import { formatDuelDay, type DuelDay } from "@/lib/alliance-duel";
import { formatDay, shiftDay } from "@/lib/calendar";
import { serverDate, WEEKDAYS } from "@/lib/time";
import { formatTrainWeek, trainHref, type NamedTrainDay } from "@/lib/train";
import { cn } from "@/lib/utils";

type Props = {
  /** Monday to Sunday, or null if it could not be loaded. */
  duel: DuelDay[] | null;
  train: NamedTrainDay[] | null;
  monday: string;
  /** The server day when the page was rendered, used until the clock starts. */
  loadedDay: string;
};

export function WeekSchedule({ duel, train, monday, loadedDay }: Props) {
  const now = useNow();
  const router = useRouter();
  // Follows the server day until someone picks a day.
  const [picked, setPicked] = useState<number | null>(null);

  const dates = WEEKDAYS.map((_, index) => shiftDay(monday, index));
  const today = dates.indexOf(now ? serverDate(now) : loadedDay);

  // The page was left open into another week, which has other dates and conductors.
  const outdated = today === -1;
  useEffect(() => {
    if (outdated) router.refresh();
  }, [outdated, router]);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-xl font-semibold">This week</h2>
        <div className="flex flex-wrap gap-2">
          <Link href={trainHref({})} className={cn(buttonVariants({ variant: "outline" }))}>
            <CalendarDays data-icon="inline-start" aria-hidden />
            Manage conductors
          </Link>
          {train && (
            <CopyButton
              text={formatTrainWeek(train)}
              label="Copy conductors"
              about="this week"
              copied="Conductors copied: this week."
            />
          )}
        </div>
      </div>
      {!train && (
        <p className="mb-4 text-destructive">
          Conductors not loaded. Refresh the page to try again.
        </p>
      )}
      <Tabs
        value={picked ?? Math.max(today, 0)}
        onValueChange={setPicked}
        className="@container gap-6"
      >
        {/* A timetable: one row per day on phones, seven joined columns when there is room. */}
        <TabsPrimitive.List
          aria-label="Days of this week"
          className="grid divide-y border bg-card @2xl:grid-cols-7 @2xl:divide-x @2xl:divide-y-0"
        >
          {dates.map((date, index) => (
            <DayTab
              key={date}
              index={index}
              date={date}
              theme={duel?.[index]?.theme}
              conductors={train?.[index]?.conductors}
              isToday={index === today}
              isPast={index < today}
            />
          ))}
        </TabsPrimitive.List>
        {dates.map((date, index) => (
          <TabsContent key={date} value={index}>
            {duel?.[index] ? (
              <DuelDetails day={duel[index]} index={index} now={now} daysAhead={index - today} />
            ) : (
              <p className="text-destructive">
                Duel schedule not loaded. Refresh the page to try again.
              </p>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

function DayTab({
  index,
  date,
  theme,
  conductors,
  isToday,
  isPast,
}: {
  index: number;
  date: string;
  theme?: string;
  conductors?: NamedTrainDay["conductors"];
  isToday: boolean;
  isPast: boolean;
}) {
  // Amber already carries the contrast today, so only the other days have quieter text.
  const quiet = !isToday && "text-muted-foreground";
  return (
    <TabsPrimitive.Tab
      value={index}
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "relative grid min-h-11 min-w-0 cursor-pointer grid-cols-[4rem_1fr_1fr] gap-x-2 px-3 py-2 text-left text-[0.9375rem]/5 outline-none",
        "focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring",
        "@2xl:flex @2xl:min-h-32 @2xl:flex-col @2xl:gap-2 @2xl:p-3",
        // The open day: a bar on the side the details are on, or at the start of a row.
        "before:absolute before:inset-y-2 before:left-1 before:w-1 @2xl:before:inset-x-3 @2xl:before:inset-y-auto @2xl:before:bottom-1 @2xl:before:h-1 @2xl:before:w-auto",
        isToday
          ? "bg-now text-now-foreground data-active:before:bg-now-foreground"
          : "hover:bg-muted data-active:bg-muted data-active:before:bg-primary",
        isPast && "text-muted-foreground",
      )}
    >
      <span className="flex flex-col font-condensed tabular-nums @2xl:w-full @2xl:flex-row @2xl:justify-between">
        <span className={cn(isToday && "font-semibold")}>
          {formatDay(date, { weekday: "short" })} {formatDay(date, { day: "numeric" })}
        </span>
        {isToday && <span className="font-semibold">Today</span>}
      </span>
      <span className="min-w-0 font-medium wrap-break-word">{theme}</span>
      {conductors && (
        <span className="flex min-w-0 flex-col gap-1 text-sm wrap-anywhere @2xl:mt-auto">
          {conductors.length === 0 && <span className={cn(quiet)}>No conductor</span>}
          {conductors.map(({ name, passedTo }) => (
            <span key={name}>
              <span className={cn(passedTo && quiet)}>{name}</span>
              {passedTo && (
                <span className="flex gap-1">
                  <ArrowRight className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span className="sr-only">passed to</span>
                  <span className="min-w-0">{passedTo}</span>
                </span>
              )}
            </span>
          ))}
        </span>
      )}
    </TabsPrimitive.Tab>
  );
}

function DuelDetails({
  day,
  index,
  now,
  daysAhead,
}: {
  day: DuelDay;
  index: number;
  now: Date | null;
  daysAhead: number;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="min-w-0 text-xl font-semibold wrap-break-word">
          Alliance Duel day {index + 1}: {day.theme}
        </h3>
        <CopyButton
          text={formatDuelDay(day)}
          label="Copy Duel details"
          about={day.weekday}
          copied={`Duel details copied: ${day.weekday}.`}
        />
      </div>
      {day.warning && (
        <p className="flex max-w-prose gap-2 text-base wrap-anywhere text-destructive">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          {day.warning}
        </p>
      )}
      {day.armsRace && <DayLine armsRace={day.armsRace} now={now} daysAhead={daysAhead} />}
      <div className="grid gap-x-8 gap-y-6 @2xl:grid-cols-2 @2xl:grid-rows-[auto_1fr] @5xl:grid-cols-3 @5xl:grid-rows-none">
        {/* On medium widths this fills the left column, with the other two stacked beside it. */}
        <Section
          title="Earns points"
          items={day.points}
          className="@2xl:row-span-2 @5xl:row-span-1"
        />
        <Section title="Prepare" items={day.prepare} />
        <Section title="On the day" items={day.steps} />
      </div>
    </div>
  );
}

function Section({
  title,
  items,
  className,
}: {
  title: string;
  items: string[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section className={className}>
      <h4 className="mb-2 text-base font-medium">{title}</h4>
      <ul className="flex max-w-prose list-disc flex-col gap-2 pl-5 text-base wrap-anywhere marker:text-muted-foreground">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
