import type { TrackerChange } from "@/data/trackers";
import { formatDay } from "@/lib/calendar";
import { SERVER_TIME_ZONE } from "@/lib/time";
import { SHOWN_LOG } from "@/lib/trackers";
import { cn } from "@/lib/utils";

export const showDay = (day: string) =>
  formatDay(day, { weekday: "short", month: "short", day: "numeric", year: "numeric" });

// Fixed locale and zone, so server and browser render the same text.
const LOG_TIME = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: SERVER_TIME_ZONE,
});

const describe = ({ change, date, removed }: TrackerChange) => {
  if (removed) return "Tracker removed";
  if (date) return `${change > 0 ? "Logged" : "Removed"} ${showDay(date)}`;
  return change > 0 ? "Added 1" : "Took away 1";
};

/** A list of changes, newest first. Give each a `name` when they are from different members. */
export function TrackerLog({
  changes,
  className,
}: {
  changes: (TrackerChange & { name?: string })[];
  className?: string;
}) {
  if (changes.length === 0) return <p className="text-muted-foreground">No changes yet.</p>;
  return (
    <>
      <ul className={cn("max-h-72 divide-y overflow-y-auto", className)}>
        {changes.map((change, index) => (
          <li key={`${change.at}-${index}`} className="flex flex-wrap justify-between gap-x-4 py-2">
            {change.name && <span className="w-full font-medium wrap-anywhere">{change.name}</span>}
            <span>{describe(change)}</span>
            <time dateTime={change.at} className="text-muted-foreground tabular-nums">
              {LOG_TIME.format(new Date(change.at))}
            </time>
          </li>
        ))}
      </ul>
      {changes.length === SHOWN_LOG && (
        <p className="mt-2 text-muted-foreground">Showing the latest {SHOWN_LOG} changes.</p>
      )}
    </>
  );
}
