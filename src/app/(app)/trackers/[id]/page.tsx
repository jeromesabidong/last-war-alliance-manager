import { ArrowLeft, CalendarDays } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { TrackerIcon } from "@/components/tracker-icon";
import { TrackerLog } from "@/components/tracker-log";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMembers } from "@/data/members";
import { getTracker } from "@/data/trackers";
import { serverDate } from "@/lib/time";
import { KIND_DETAILS, SHOWN_LOG, TYPE_LABELS, countOf, isAutomatic } from "@/lib/trackers";
import { cn } from "@/lib/utils";
import { TrackerDialog } from "../tracker-dialog";
import { DeleteTracker } from "./delete-tracker";
import { MemberRecords } from "./member-records";
import { TrackDialog } from "./track-dialog";

// The log sits to the right once the list beside it still has room for names.
const LAYOUT = "grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]";

type Params = PageProps<"/trackers/[id]">["params"];

export default function TrackerPage({ params }: { params: Params }) {
  return (
    <>
      <Link href="/trackers" className={buttonVariants({ variant: "ghost", className: "mb-2 -ml-2" })}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Trackers
      </Link>
      <Suspense fallback={<TrackerSkeleton />}>
        <TrackerContent params={params} />
      </Suspense>
    </>
  );
}

async function TrackerContent({ params }: { params: Params }) {
  const { id } = await params;
  const [found, members] = await Promise.all([getTracker(id), getMembers()]);
  if (!found) notFound();
  const { tracker, records } = found;
  const all = members.flatMap((member) => {
    const record = records.get(member.id);
    return record ? [{ member, record }] : [];
  });
  const rows = all.filter(({ record }) => !record.removed);
  // Each record has its latest changes, so the latest overall are among them. Members the tracker
  // was removed from are included.
  const log = all
    .flatMap(({ member, record }) => record.log.map((change) => ({ ...change, name: member.name })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, SHOWN_LOG);
  const automatic = isAutomatic(tracker);
  const { label } = KIND_DETAILS[tracker.kind];
  const today = serverDate(new Date());
  return (
    <>
      <PageHeader
        icon={<TrackerIcon name={tracker.icon} />}
        title={tracker.name}
        description={`${label} · ${TYPE_LABELS[tracker.type]} · ${countOf(rows.length, "member")}`}
      />
      <div className={LAYOUT}>
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-wrap gap-2">
            {automatic ? (
              <Link href="/events/train-conductors" className={cn(buttonVariants())}>
                <CalendarDays data-icon="inline-start" aria-hidden />
                Open train calendar
              </Link>
            ) : (
              <TrackDialog tracker={tracker} members={members} today={today} />
            )}
            <TrackerDialog tracker={tracker} />
            {!automatic && <DeleteTracker tracker={tracker} />}
          </div>
          {automatic && (
            <p className="text-muted-foreground">
              Follows the train calendar, so set, swap or remove conductors there. A day that was
              passed on counts for the member who received it.
            </p>
          )}
          {members.length === 0 ? (
            <p className="text-muted-foreground">
              No members yet. Add them on the{" "}
              <Link href="/members" className="text-primary underline underline-offset-3">
                Members page
              </Link>{" "}
              first.
            </p>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground">
              {automatic
                ? "No conductors yet."
                : "No records yet. Track members to start their records."}
            </p>
          ) : (
            <MemberRecords tracker={tracker} rows={rows} today={today} />
          )}
        </div>
        <section className="min-w-0">
          <h2 className="text-xl font-[650]">Log</h2>
          <p className="mb-2 text-sm text-muted-foreground">Times are in server time.</p>
          <TrackerLog changes={log} className="max-h-120 border-y text-sm" />
        </section>
      </div>
    </>
  );
}

function TrackerSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-8">
      <Skeleton className="h-14 w-64" />
      <div className={LAYOUT}>
        <div className="flex flex-col gap-8">
          <Skeleton className="h-11 w-full max-w-96 md:h-9" />
          <Skeleton className="h-64" />
        </div>
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
