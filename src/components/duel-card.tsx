import { Swords } from "lucide-react";
import { Suspense } from "react";
import { DuelSchedule } from "@/components/duel-schedule";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getDuelDays } from "@/data/duel-days";
import type { DuelDay } from "@/lib/alliance-duel";
import { requireSession } from "@/lib/auth";

export function DuelCard({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-xl font-[650]">
          <h2 className="flex items-center gap-2">
            <Swords className="size-5 shrink-0" aria-hidden />
            Alliance Duel (VS)
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="@container">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <SavedDuelSchedule />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function SavedDuelSchedule() {
  // Outside the try block, so a redirect to login is not caught.
  await requireSession();
  let days: DuelDay[];
  try {
    days = await getDuelDays();
  } catch (error) {
    // A database problem must not take down the rest of the dashboard.
    console.error("Loading the duel schedule failed", error);
    return <p className="text-destructive">Schedule not loaded. Refresh the page to try again.</p>;
  }
  return <DuelSchedule days={days} />;
}
