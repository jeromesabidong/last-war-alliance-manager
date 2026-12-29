import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getSettings, type Settings } from "@/data/settings";
import { requireSession } from "@/lib/auth";

const DEFAULT_NAME = "Last War Alliance";

export function AllianceName() {
  return (
    <Suspense fallback={<Skeleton className="h-5 w-32" />}>
      <SavedAllianceName />
    </Suspense>
  );
}

async function SavedAllianceName() {
  // Outside the try block, so a redirect to login is not caught.
  await requireSession();
  let settings: Settings | null = null;
  try {
    settings = await getSettings();
  } catch (error) {
    // This is in the layout: a database problem must not take down every page.
    console.error("Loading the alliance name failed", error);
  }
  return (
    // Long names are cut short; the server number always stays visible.
    <span className="flex min-w-0 gap-1.5">
      <span className="truncate">{settings?.allianceName ?? DEFAULT_NAME}</span>
      {settings && (
        <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
          #{settings.serverNumber}
        </span>
      )}
    </span>
  );
}
