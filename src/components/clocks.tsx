"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/hooks/use-now";
import { formatClock, SERVER_TIME_ZONE } from "@/lib/time";

/** Server time first, because everything in the game follows it. */
export function Clocks() {
  const now = useNow();
  return (
    <dl className="grid grid-cols-2 gap-4">
      <Clock label="Server time" now={now} timeZone={SERVER_TIME_ZONE} />
      <Clock label="Your time" now={now} />
    </dl>
  );
}

function Clock({ label, now, timeZone }: { label: string; now: Date | null; timeZone?: string }) {
  const clock = now && formatClock(now, timeZone);
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      {clock ? (
        <>
          <dd className="text-xl font-semibold tabular-nums">{clock.time}</dd>
          <dd className="text-sm text-muted-foreground tabular-nums">
            {clock.date} ({clock.offset})
          </dd>
        </>
      ) : (
        <dd>
          <Skeleton className="h-7 w-28" />
          <Skeleton className="mt-1 h-4 w-28" />
        </dd>
      )}
    </div>
  );
}
