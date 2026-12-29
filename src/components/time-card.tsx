"use client";

import { MapPin, Server, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/hooks/use-now";
import { formatClock, SERVER_TIME_ZONE } from "@/lib/time";

export function TimeCard({ className }: { className?: string }) {
  const now = useNow();

  return (
    <Card className={className}>
      <CardContent className="@container">
        <dl className="grid gap-4 @md:grid-cols-2">
          <Clock icon={Server} label="Server time" now={now} timeZone={SERVER_TIME_ZONE} />
          <Clock
            icon={MapPin}
            label="Local time (your location)"
            now={now}
          />
        </dl>
      </CardContent>
    </Card>
  );
}

function Clock({
  icon: Icon,
  label,
  now,
  timeZone,
}: {
  icon: LucideIcon;
  label: string;
  now: Date | null;
  timeZone?: string;
}) {
  const clock = now && formatClock(now, timeZone);
  return (
    <div>
      <dt className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4 shrink-0" aria-hidden />
        {label}
      </dt>
      {clock ? (
        <>
          <dd className="text-title font-bold tabular-nums">{clock.time}</dd>
          <dd className="text-muted-foreground tabular-nums">
            {clock.date} ({clock.offset})
          </dd>
        </>
      ) : (
        <dd>
          <Skeleton className="h-8 w-36" />
          <Skeleton className="mt-1 h-4 w-28" />
        </dd>
      )}
    </div>
  );
}
