import { PiggyBank } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { SaveWeekForm } from "@/components/save-week-form";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSettings, type Settings } from "@/data/settings";
import { requireSession } from "@/lib/auth";
import { serverWeek } from "@/lib/time";

export function SaveWeekCard({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardContent>
        <h2 className="flex items-center gap-2 text-muted-foreground">
          <PiggyBank className="size-4 shrink-0" aria-hidden />
          Save week
        </h2>
        <Suspense fallback={<SaveWeekSkeleton />}>
          <SavedSaveWeek />
        </Suspense>
      </CardContent>
    </Card>
  );
}

async function SavedSaveWeek() {
  // Outside the try block, so a redirect to login is not caught.
  await requireSession();
  let settings: Settings | null;
  try {
    settings = await getSettings();
  } catch (error) {
    // A database problem must not take down the rest of the dashboard.
    console.error("Loading the save week failed", error);
    return <p className="mt-1 text-destructive">Save week not loaded. Refresh the page to try again.</p>;
  }
  if (!settings) {
    return (
      <p className="mt-1">
        <Link href="/settings" className="text-primary underline underline-offset-4">
          Save your alliance settings
        </Link>{" "}
        first.
      </p>
    );
  }
  return <SaveWeekForm saveWeek={settings.saveWeek} loadedWeek={serverWeek(new Date())} />;
}

function SaveWeekSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton className="h-8 w-20" />
      <Skeleton className="mt-1 h-4 w-28" />
      <Skeleton className="mt-4 h-11 w-36 md:h-9" />
    </div>
  );
}
