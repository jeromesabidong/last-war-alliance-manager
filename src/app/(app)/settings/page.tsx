import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getSettings } from "@/data/settings";
import { SettingsForm } from "./settings-form";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Your alliance and the server it plays on." />
      <Suspense fallback={<SettingsFormSkeleton />}>
        <SettingsContent />
      </Suspense>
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

function SettingsFormSkeleton() {
  return (
    <div aria-hidden className="flex max-w-sm flex-col gap-4">
      <Skeleton className="h-16 md:h-14" />
      <Skeleton className="h-16 md:h-14" />
      <Skeleton className="h-11 w-32 md:h-9" />
    </div>
  );
}
