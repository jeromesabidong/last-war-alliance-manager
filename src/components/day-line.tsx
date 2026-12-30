import { Skeleton } from "@/components/ui/skeleton";
import type { DuelDay } from "@/lib/alliance-duel";
import { SERVER_TIME_ZONE, serverMoment } from "@/lib/time";

// Arms Race events change every four hours.
const TICKS = [0, 4, 8, 12, 16, 20, 24];
const MS_PER_DAY = 86_400_000;

/** The server day as a line, with the best time to play and, for today, the current time. */
export function DayLine({
  armsRace: { event, startHour, endHour },
  now,
  daysAhead,
}: {
  armsRace: NonNullable<DuelDay["armsRace"]>;
  now: Date | null;
  daysAhead: number;
}) {
  if (!now) return <Skeleton aria-hidden className="h-28 max-w-3xl" />;

  const start = serverMoment(now, daysAhead, startHour);
  const end = serverMoment(now, daysAhead, endHour);
  const format = (moment: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", ...options }).format(
      moment,
    );
  const server = { timeZone: SERVER_TIME_ZONE };
  // Local time is often already the next day, so name the weekday, twice only if it changes.
  const endWeekday = start.getDay() === end.getDay() ? undefined : "short";
  const elapsed = ((now.getTime() - serverMoment(now, 0, 0).getTime()) / MS_PER_DAY) * 100;

  return (
    <div className="max-w-3xl tabular-nums">
      <p className="text-base">
        Best time: {format(start, server)} – {format(end, server)} server time, during {event} in
        Arms Race
      </p>
      <p className="text-sm text-muted-foreground">
        {format(start, { weekday: "short" })} – {format(end, { weekday: endWeekday })} your time
      </p>
      {/* The words above and the clock on the dashboard say the same. */}
      <div aria-hidden className="mt-3 font-condensed text-sm">
        {daysAhead === 0 && (
          <div className="relative h-7">
            {/* Shifted by its own share of the width, so it never sticks out at either end. */}
            <span
              className="absolute rounded-sm bg-now px-2 py-0.5 whitespace-nowrap text-now-foreground"
              style={{ left: `${elapsed}%`, transform: `translateX(-${elapsed}%)` }}
            >
              Now{" "}
              {new Intl.DateTimeFormat("en", {
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23",
                ...server,
              }).format(now)}
            </span>
          </div>
        )}
        <div className="relative h-2 bg-border">
          <span
            className="absolute inset-y-0 bg-primary"
            style={{
              left: `${(startHour / 24) * 100}%`,
              width: `${((endHour - startHour) / 24) * 100}%`,
            }}
          />
          {daysAhead === 0 && (
            <span
              className="absolute -top-1 -bottom-1 w-0.5 bg-foreground"
              style={{ left: `${elapsed}%`, transform: `translateX(-${elapsed}%)` }}
            />
          )}
        </div>
        <div className="mt-1 flex justify-between text-muted-foreground">
          {TICKS.map((hour) => (
            <span key={hour} className="flex w-0 justify-center first:justify-start last:justify-end">
              {String(hour).padStart(2, "0")}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
