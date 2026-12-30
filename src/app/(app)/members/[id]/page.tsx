import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { RankBadge } from "@/components/rank-badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMembers } from "@/data/members";
import { getMemberTrackers } from "@/data/trackers";
import { ROLE_TITLES } from "@/lib/roles";
import { serverDate } from "@/lib/time";
import { KIND_DETAILS, TRACKER_KINDS, isAutomatic } from "@/lib/trackers";
import { AttachDialog } from "./attach-dialog";
import { TrackerList } from "./tracker-list";

type Params = PageProps<"/members/[id]">["params"];

export default function MemberPage({ params }: { params: Params }) {
  return (
    <>
      <Link href="/members" className={buttonVariants({ variant: "ghost", className: "mb-2 -ml-2" })}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Members
      </Link>
      <Suspense fallback={<MemberSkeleton />}>
        <MemberContent params={params} />
      </Suspense>
    </>
  );
}

async function MemberContent({ params }: { params: Params }) {
  const { id } = await params;
  const member = (await getMembers()).find((other) => other.id === id);
  if (!member) notFound();
  const trackers = await getMemberTrackers(member.id);
  const manual = trackers.filter(({ tracker }) => !isAutomatic(tracker));
  const attached = trackers.flatMap(({ tracker, record }) => (record ? [{ tracker, record }] : []));
  const today = serverDate(new Date());
  return (
    <>
      <PageHeader
        title={member.name}
        description={
          <span className="flex items-center gap-2">
            <RankBadge role={member.role} />
            {ROLE_TITLES[member.role]}
          </span>
        }
        className="max-w-3xl"
        actions={
          <AttachDialog
            member={member}
            trackers={manual.flatMap(({ tracker, record }) => (record ? [] : [tracker]))}
            today={today}
          />
        }
      />
      <div className="flex max-w-3xl flex-col gap-8">
        {attached.length === 0 && manual.length === 0 ? (
          <p className="text-muted-foreground">
            There are no trackers to attach yet. Add one on the{" "}
            <Link href="/trackers" className="text-primary underline underline-offset-3">
              Trackers page
            </Link>{" "}
            first.
          </p>
        ) : attached.length === 0 ? (
          <p className="text-muted-foreground">
            No trackers attached yet. Attach one to start logging for this member.
          </p>
        ) : (
          TRACKER_KINDS.map((kind) => {
            const { label, icon: Icon } = KIND_DETAILS[kind];
            const rows = attached.filter(({ tracker }) => tracker.kind === kind);
            return (
              rows.length > 0 && (
                <section key={kind}>
                  <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold">
                    <Icon className="size-5 shrink-0" aria-hidden />
                    {label}
                  </h2>
                  <TrackerList member={member} rows={rows} today={today} />
                </section>
              )
            );
          })
        )}
      </div>
    </>
  );
}

function MemberSkeleton() {
  return (
    <div aria-hidden className="flex max-w-3xl flex-col gap-8">
      <Skeleton className="h-14 w-64" />
      <Skeleton className="h-64" />
    </div>
  );
}
