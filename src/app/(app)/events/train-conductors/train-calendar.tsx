"use client";

import { ArrowRight, Check, ChevronLeft, ChevronRight, TrainFront } from "lucide-react";
import Link from "next/link";
import { createContext, use, useEffect, useRef, useState, type ComponentProps, type KeyboardEvent } from "react";
import type { DayButton } from "react-day-picker";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import type { Member } from "@/data/members";
import type { TrainDay } from "@/data/train-days";
import { formatDay, fromLocalDate, shiftDay, shiftMonth, toLocalDate, weekdayOf } from "@/lib/calendar";
import { showToast } from "@/lib/toast";
import { WEEKDAYS } from "@/lib/time";
import { MAX_TRAIN_DAYS, trainHref, type NamedTrainDay } from "@/lib/train";
import { cn } from "@/lib/utils";
import { TrainActions } from "./train-actions";

const DaysContext = createContext<Map<string, NamedTrainDay>>(new Map());

export function TrainCalendar({
  month,
  today,
  members,
  days,
  searchedId,
}: {
  month: string;
  today: string;
  members: Member[];
  days: TrainDay[];
  /** Kept in the month links, so the member search stays open. */
  searchedId?: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  const names = new Map(members.map(({ id, name }) => [id, name]));
  const nameOf = (id: string) => names.get(id) ?? "Unknown member";
  const namedDays = days.map(({ date, conductors }) => ({
    date,
    conductors: conductors.map(({ memberId, passedTo }) => ({
      name: nameOf(memberId),
      passedTo: passedTo && nameOf(passedTo),
    })),
  }));
  // Not the calendar's own `max`, which drops the whole selection when it is exceeded.
  const select = (dates: Date[] = []) => {
    if (dates.length > MAX_TRAIN_DAYS)
      showToast(`Day not selected. You can select up to ${MAX_TRAIN_DAYS} days at a time.`, "error");
    else setSelected(dates.map(fromLocalDate).sort());
  };

  return (
    <div className="@container min-w-0">
      <div className="flex flex-col gap-4">
        <MonthNav month={month} currentMonth={today.slice(0, 7)} searchedId={searchedId} />
        {members.length === 0 && (
          <p className="text-muted-foreground">
            No members yet.{" "}
            <Link href="/members" className="text-primary underline underline-offset-4">
              Add members
            </Link>{" "}
            before you set a conductor.
          </p>
        )}
        <DaysContext value={new Map(namedDays.map((day) => [day.date, day]))}>
          <Calendar
            mode="multiple"
            month={toLocalDate(`${month}-01`)}
            today={toLocalDate(today)}
            selected={selected.map(toLocalDate)}
            onSelect={select}
            weekStartsOn={1}
            hideNavigation
            formatters={{ formatWeekdayName: (day) => WEEKDAYS[(day.getDay() + 6) % 7] }}
            className="p-0"
            classNames={{
              root: "w-full",
              month_caption: "sr-only",
              month_grid: "w-full table-fixed border-collapse",
              weekdays: "",
              weekday: "px-2 py-2 text-left text-sm font-normal text-muted-foreground",
              week: "",
              day: "border p-0",
              today: "",
            }}
            components={{ DayButton: TrainDayButton }}
          />
        </DaysContext>
        <TrainActions
          selected={selected}
          days={days}
          members={members}
          onClear={() => setSelected([])}
        />
        <DayList days={namedDays} today={today} />
      </div>
    </div>
  );
}

function MonthNav({
  month,
  currentMonth,
  searchedId,
}: {
  month: string;
  currentMonth: string;
  searchedId?: string;
}) {
  const href = (to?: string) => trainHref({ month: to, member: searchedId });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="mr-auto text-xl font-semibold" aria-live="polite">
        {formatDay(`${month}-01`, { month: "long", year: "numeric" })}
      </h2>
      <div className="flex gap-2">
      {month !== currentMonth && (
        <Link href={href()} className={cn(buttonVariants({ variant: "outline" }))}>
          This month
        </Link>
      )}
      <Link
        href={href(shiftMonth(month, -1))}
        aria-label="Previous month"
        className={cn(buttonVariants({ variant: "outline", size: "icon" }))}
      >
        <ChevronLeft aria-hidden />
      </Link>
      <Link
        href={href(shiftMonth(month, 1))}
        aria-label="Next month"
        className={cn(buttonVariants({ variant: "outline", size: "icon" }))}
      >
        <ChevronRight aria-hidden />
      </Link>
      </div>
    </div>
  );
}

/**
 * Moves focus with the arrow, Home and End keys. The calendar's own handling skips the days
 * of neighboring months. Returns false for other keys.
 */
function moveFocus(event: KeyboardEvent<HTMLButtonElement>, day: string) {
  const steps: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
    Home: -weekdayOf(day),
    End: 6 - weekdayOf(day),
  };
  if (!(event.key in steps)) return false;
  event.preventDefault();
  event.currentTarget
    .closest("table")
    ?.querySelector<HTMLButtonElement>(`[data-day="${shiftDay(day, steps[event.key])}"] button`)
    ?.focus();
  return true;
}

/** Shows names when there is room for them, and only icons on phones, where the list has the names. */
function TrainDayButton({
  day,
  modifiers,
  className,
  "aria-label": label,
  onKeyDown,
  ...props
}: ComponentProps<typeof DayButton>) {
  const ref = useRef<HTMLButtonElement>(null);
  // The calendar moves focus by marking the day the arrow keys reach.
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const train = use(DaysContext).get(day.isoDate);
  const description = !train
    ? "No conductor"
    : `${train.conductors.length === 1 ? "Conductor" : "Conductors"}: ${train.conductors
        .map(({ name, passedTo }) => (passedTo ? `${name}, passed to ${passedTo}` : name))
        .join("; ")}`;

  return (
    <button
      ref={ref}
      {...props}
      onKeyDown={(event) => moveFocus(event, day.isoDate) || onKeyDown?.(event)}
      aria-label={`${label}. ${description}`}
      className={cn(
        className,
        "relative flex h-20 w-full flex-col items-start gap-1 p-1 text-left text-sm outline-none select-none hover:bg-muted focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50 @2xl:h-32 @2xl:p-2",
        modifiers.selected && "bg-muted inset-ring-2 inset-ring-primary",
      )}
    >
      <span className="flex w-full items-center justify-between">
        <span
          className={cn(
            "rounded-sm px-1 tabular-nums",
            modifiers.today && "bg-now font-semibold text-now-foreground",
          )}
        >
          {modifiers.outside && (
            <span className="hidden @2xl:inline">
              {formatDay(day.isoDate, { month: "short" })}{" "}
            </span>
          )}
          {day.date.getDate()}
        </span>
        {modifiers.today && <span className="hidden @2xl:inline">Today</span>}
        {modifiers.selected && <Check className="size-4 text-primary" aria-hidden />}
      </span>
      {train && (
        <>
          <span className="flex flex-wrap items-center gap-0.5 px-1 @2xl:hidden">
            <TrainFront className="size-4" aria-hidden />
            {train.conductors.length > 1 && train.conductors.length}
            {train.conductors.some(({ passedTo }) => passedTo) && (
              <ArrowRight className="size-4" aria-hidden />
            )}
          </span>
          <span className="hidden w-full flex-col gap-1 px-1 @2xl:flex">
            {train.conductors.map(({ name, passedTo }) => (
              <span key={name} className="flex flex-col">
                <span
                  className={cn("line-clamp-1 wrap-anywhere", passedTo && "text-muted-foreground")}
                >
                  {name}
                </span>
                {passedTo && (
                  <span className="flex gap-1">
                    <ArrowRight className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span className="line-clamp-1 min-w-0 wrap-anywhere">{passedTo}</span>
                  </span>
                )}
              </span>
            ))}
          </span>
        </>
      )}
    </button>
  );
}

function DayList({ days, today }: { days: NamedTrainDay[]; today: string }) {
  if (days.length === 0)
    return <p className="text-muted-foreground">No conductors set in these weeks.</p>;
  return (
    <section className="@2xl:hidden">
      <h3 className="mb-2 font-semibold">Conductors in these weeks</h3>
      <ul className="divide-y border-y">
        {days.map(({ date, conductors }) => (
          <li key={date} className="flex gap-4 py-2">
            <span className="w-24 shrink-0 text-muted-foreground tabular-nums">
              {formatDay(date, { weekday: "short", month: "short", day: "numeric" })}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
              {conductors.map(({ name, passedTo }) => (
                <span key={name}>
                  {name}
                  {passedTo && (
                    <span className="block text-sm text-muted-foreground">
                      Passed to {passedTo}
                    </span>
                  )}
                </span>
              ))}
            </span>
            {date === today && <Badge variant="now">Today</Badge>}
          </li>
        ))}
      </ul>
    </section>
  );
}
