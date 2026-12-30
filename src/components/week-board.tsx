import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { WeekSchedule } from "@/components/week-schedule";
import { getDuelDays } from "@/data/duel-days";
import { getMembers } from "@/data/members";
import { getTrainDays } from "@/data/train-days";
import type { DuelDay } from "@/lib/alliance-duel";
import { requireSession } from "@/lib/auth";
import { shiftDay } from "@/lib/calendar";
import { serverDate, serverWeek, WEEKDAYS } from "@/lib/time";
import type { NamedTrainDay } from "@/lib/train";

/** The server week: each day's Alliance Duel theme and train conductors, with details below. */
export function WeekBoard() {
  return (
    <Suspense
      fallback={
        <div aria-hidden className="flex flex-col gap-4">
          <Skeleton className="h-11 w-32 md:h-9" />
          <Skeleton className="h-96" />
        </div>
      }
    >
      <SavedWeek />
    </Suspense>
  );
}

async function SavedWeek() {
  // Outside the loaders below, so a redirect to login is not caught.
  await requireSession();
  const now = new Date();
  // One failing must not hide the other, or the rest of the page.
  const [duel, train] = await Promise.all([loadDuel(), loadTrain(now)]);
  return <WeekSchedule duel={duel} train={train} monday={serverWeek(now)} loadedDay={serverDate(now)} />;
}

async function loadDuel(): Promise<DuelDay[] | null> {
  try {
    return await getDuelDays();
  } catch (error) {
    console.error("Loading the duel schedule failed", error);
    return null;
  }
}

async function loadTrain(now: Date): Promise<NamedTrainDay[] | null> {
  try {
    // A month comes with its full weeks, so this always covers the whole current week.
    const [members, days] = await Promise.all([
      getMembers(),
      getTrainDays(serverDate(now).slice(0, 7)),
    ]);
    const nameOf = (id: string) =>
      members.find((member) => member.id === id)?.name ?? "Unknown member";
    return WEEKDAYS.map((_, index) => {
      const date = shiftDay(serverWeek(now), index);
      const conductors = days.find((day) => day.date === date)?.conductors ?? [];
      return {
        date,
        conductors: conductors.map(({ memberId, passedTo }) => ({
          name: nameOf(memberId),
          passedTo: passedTo && nameOf(passedTo),
        })),
      };
    });
  } catch (error) {
    console.error("Loading the train conductors failed", error);
    return null;
  }
}
