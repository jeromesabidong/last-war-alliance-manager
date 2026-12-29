"use client";

import { Clock, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNow } from "@/hooks/use-now";
import { formatDuelDay, type DuelDay } from "@/lib/alliance-duel";
import { SERVER_TIME_ZONE, serverMoment, serverWeekday } from "@/lib/time";

export function DuelSchedule({ days }: { days: DuelDay[] }) {
  const now = useNow();
  // Follows the server day until someone picks a tab.
  const [picked, setPicked] = useState<number | null>(null);

  if (now === null) return <Skeleton className="h-96" />;
  const today = serverWeekday(now);

  return (
    <Tabs value={picked ?? today} onValueChange={setPicked} className="gap-4">
      <TabsList className="w-full @2xl:w-fit" aria-label="Duel day">
        {days.map((day, index) => (
          <TabsTrigger
            key={day.weekday}
            value={index}
            aria-current={index === today ? "date" : undefined}
            className="@2xl:px-4"
          >
            {day.weekday}
          </TabsTrigger>
        ))}
      </TabsList>
      {days.map((day, index) => (
        <TabsContent key={day.weekday} value={index}>
          <DuelDetails day={day} index={index} now={now} today={today} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function DuelDetails({
  day,
  index,
  now,
  today,
}: {
  day: DuelDay;
  index: number;
  now: Date;
  today: number;
}) {
  // On Sunday the other tabs are about the coming week; otherwise about this one.
  const daysAhead = today === 6 && index < 6 ? index + 1 : index - today;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="min-w-0 text-base font-bold wrap-break-word">
            Day {index + 1}: {day.theme}
          </h3>
          {daysAhead === 0 && <Badge variant="now">Today</Badge>}
          {daysAhead === 1 && <Badge variant="outline">Tomorrow</Badge>}
        </div>
        {day.armsRace && (
          <BestTime
            event={day.armsRace.event}
            start={serverMoment(now, daysAhead, day.armsRace.startHour)}
            end={serverMoment(now, daysAhead, day.armsRace.endHour)}
          />
        )}
        {day.warning && (
          <p className="flex max-w-prose gap-2 text-base wrap-anywhere text-destructive">
            <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            {day.warning}
          </p>
        )}
        <CopyButton
          text={formatDuelDay(day)}
          about={day.weekday}
          copied={`Details copied: ${day.weekday}.`}
          className="mt-2 self-start"
        />
      </div>
      <div className="grid gap-x-8 gap-y-4 @2xl:grid-cols-2 @2xl:grid-rows-[auto_1fr] @5xl:grid-cols-3 @5xl:grid-rows-none">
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

function BestTime({ event, start, end }: { event: string; start: Date; end: Date }) {
  const format = (moment: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", ...options }).format(
      moment,
    );
  const server = { timeZone: SERVER_TIME_ZONE };
  // Local time is often already the next day, so name the weekday, twice only if it changes.
  const endWeekday = start.getDay() === end.getDay() ? undefined : "short";
  return (
    <div className="flex gap-2 tabular-nums">
      <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        <p>
          Best time: {format(start, server)} – {format(end, server)} server time, during {event} in Arms
          Race
        </p>
        <p className="text-muted-foreground">
          {format(start, { weekday: "short" })} – {format(end, { weekday: endWeekday })} local time
        </p>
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
      <h4 className="mb-2 text-muted-foreground">{title}</h4>
      <ul className="flex max-w-prose list-disc flex-col gap-2 pl-5 text-base wrap-anywhere marker:text-muted-foreground">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
