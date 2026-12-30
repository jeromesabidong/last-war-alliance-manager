import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getDuelDays } from "@/data/duel-days";
import { getSettings } from "@/data/settings";
import type { DuelDay } from "@/lib/alliance-duel";
import { requireSession } from "@/lib/auth";
import { DuelDayDialog } from "./duel-day-dialog";
import { SettingsForm } from "./settings-form";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Alliance</h2>
          <Suspense fallback={<SettingsFormSkeleton />}>
            <SettingsContent />
          </Suspense>
        </section>
        <section className="max-w-xl">
          <h2 className="text-xl font-semibold">Alliance Duel (VS)</h2>
          <p className="mt-1 mb-2 text-sm text-muted-foreground">
            The details shown for each day on the dashboard and Events
          </p>
          <Suspense fallback={<Skeleton className="h-96 md:h-80" />}>
            <DuelDayList />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function SettingsContent() {
  const settings = await getSettings();
  return (
    <SettingsForm
      initialValues={{
        allianceName: settings?.allianceName ?? "",
        serverNumber: settings ? String(settings.serverNumber) : "",
      }}
    />
  );
}

async function DuelDayList() {
  // Outside the try block, so a redirect to login is not caught.
  await requireSession();
  let days: DuelDay[];
  try {
    days = await getDuelDays();
  } catch (error) {
    // The alliance settings above must stay usable.
    console.error("Loading the duel schedule failed", error);
    return <p className="text-destructive">Schedule not loaded. Refresh the page to try again.</p>;
  }
  return (
    <ul>
      {days.map((day) => (
        <li key={day.weekday} className="flex items-center gap-4 border-b py-1">
          <span className="w-10 shrink-0 text-muted-foreground">{day.weekday}</span>
          <span className="min-w-0 flex-1 text-base wrap-anywhere">{day.theme}</span>
          <DuelDayDialog day={day} />
        </li>
      ))}
    </ul>
  );
}

function SettingsFormSkeleton() {
  return (
    <div aria-hidden className="flex max-w-sm flex-col gap-4">
      <Skeleton className="h-16 md:h-14" />
      <Skeleton className="h-16 md:h-14" />
      <Skeleton className="h-11 w-32 md:h-9" />
    </div>
  );
}
