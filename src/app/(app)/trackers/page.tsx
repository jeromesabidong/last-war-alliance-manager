import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { TrackerIcon } from "@/components/tracker-icon";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getTrackers } from "@/data/trackers";
import { KIND_DETAILS, TRACKER_KINDS, TYPE_LABELS, countOf, isAutomatic } from "@/lib/trackers";
import { TrackerDialog } from "./tracker-dialog";

export default function TrackersPage() {
  return (
    <>
      <PageHeader title="Trackers" description="What members do in the game, by count or by date." />
      <div className="flex max-w-3xl flex-col items-start gap-8">
        <TrackerDialog />
        <Suspense fallback={<Skeleton aria-hidden className="h-64 w-full" />}>
          <TrackerList />
        </Suspense>
      </div>
    </>
  );
}

async function TrackerList() {
  const trackers = await getTrackers();
  return TRACKER_KINDS.map((kind) => {
    const { label, icon: Icon } = KIND_DETAILS[kind];
    const ofKind = trackers.filter((tracker) => tracker.kind === kind);
    return (
      <section key={kind} className="w-full">
        <h2 className="mb-2 flex items-center gap-2 text-xl font-[650]">
          <Icon className="size-5 shrink-0" aria-hidden />
          {label}
        </h2>
        {ofKind.length === 0 ? (
          <p className="text-muted-foreground">No {kind} trackers yet.</p>
        ) : (
          <ul className="divide-y border-y">
            {ofKind.map(({ id, name, icon, type, members }) => (
              <li key={id}>
                <Link
                  href={`/trackers/${id}`}
                  className="flex min-h-11 items-center gap-2 p-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                >
                  <TrackerIcon name={icon} />
                  <span className="min-w-0 flex-1 wrap-anywhere">{name}</span>
                  {isAutomatic({ id }) && <Badge variant="outline">Default</Badge>}
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                    {TYPE_LABELS[type]} · {countOf(members, "member")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  });
}
