import { ArrowRight, CalendarDays, TrainFront } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMembers, type Member } from "@/data/members";
import { getTrainDays, type TrainDay } from "@/data/train-days";
import { requireSession } from "@/lib/auth";
import { formatDay, shiftDay } from "@/lib/calendar";
import { serverDate, serverWeek, WEEKDAYS } from "@/lib/time";
import { formatTrainWeek, trainHref, type NamedTrainDay } from "@/lib/train";
import { cn } from "@/lib/utils";

export function TrainCard({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-xl font-[650]">
          <h2 className="flex items-center gap-2">
            <TrainFront className="size-5 shrink-0" aria-hidden />
            Train conductors this week
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="@container flex flex-col gap-4">
        <Suspense
          fallback={
            <>
              <Skeleton className="h-80 @2xl:h-28" />
              <ManageLink />
            </>
          }
        >
          <WeekConductors />
        </Suspense>
      </CardContent>
    </Card>
  );
}

function ManageLink() {
  return (
    <Link href={trainHref({})} className={cn(buttonVariants({ variant: "outline" }), "self-start")}>
      <CalendarDays data-icon="inline-start" aria-hidden />
      Manage conductors
    </Link>
  );
}

async function WeekConductors() {
  // Outside the try block, so a redirect to login is not caught.
  await requireSession();
  const now = new Date();
  const today = serverDate(now);
  const monday = serverWeek(now);
  let members: Member[];
  let days: TrainDay[];
  try {
    // A month comes with its full weeks, so this always covers the whole current week.
    [members, days] = await Promise.all([getMembers(), getTrainDays(today.slice(0, 7))]);
  } catch (error) {
    // A database problem must not take down the rest of the dashboard.
    console.error("Loading the train conductors failed", error);
    return (
      <>
        <p className="text-destructive">Conductors not loaded. Refresh the page to try again.</p>
        <ManageLink />
      </>
    );
  }
  const nameOf = (id: string) =>
    members.find((member) => member.id === id)?.name ?? "Unknown member";
  const week: NamedTrainDay[] = WEEKDAYS.map((_, index) => {
    const date = shiftDay(monday, index);
    const conductors = days.find((day) => day.date === date)?.conductors ?? [];
    return {
      date,
      conductors: conductors.map(({ memberId, passedTo }) => ({
        name: nameOf(memberId),
        passedTo: passedTo && nameOf(passedTo),
      })),
    };
  });

  return (
    <>
      {/* Rows on phones, one column per day when there is room. */}
      <ol className="divide-y border-y text-base @2xl:grid @2xl:grid-cols-7 @2xl:divide-x @2xl:divide-y-0 @2xl:border-x">
        {week.map(({ date, conductors }) => (
          <li
            key={date}
            aria-current={date === today ? "date" : undefined}
            className="flex min-w-0 gap-4 py-2 @2xl:flex-col @2xl:gap-2 @2xl:p-2"
          >
            <div className="flex w-24 shrink-0 flex-col items-start gap-1 @2xl:w-auto">
              <span className="text-sm text-muted-foreground tabular-nums">
                {formatDay(date, { weekday: "short", month: "short", day: "numeric" })}
              </span>
              {date === today && <Badge variant="now">Today</Badge>}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
              {conductors.length === 0 && (
                <span className="text-sm text-muted-foreground">No conductor</span>
              )}
              {conductors.map(({ name, passedTo }) => (
                <span key={name}>
                  <span className={cn(passedTo && "text-muted-foreground")}>{name}</span>
                  {passedTo && (
                    <span className="flex gap-1">
                      <ArrowRight className="mt-1 size-4 shrink-0" aria-hidden />
                      <span className="sr-only">passed to</span>
                      <span className="min-w-0">{passedTo}</span>
                    </span>
                  )}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <ManageLink />
        <CopyButton
          text={formatTrainWeek(week)}
          about="this week's conductors"
          copied="Details copied: this week's conductors."
        />
      </div>
    </>
  );
}
