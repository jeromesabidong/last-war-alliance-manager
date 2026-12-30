import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getMembers } from "@/data/members";
import { MemberRoster } from "./member-roster";

export default function MembersPage() {
  return (
    <>
      <PageHeader title="Members" description="Your roster by role. R5 are alliance officials. Open a member to log their trackers." />
      <Suspense fallback={<MemberRosterSkeleton />}>
        <MembersContent />
      </Suspense>
    </>
  );
}

async function MembersContent() {
  return <MemberRoster members={await getMembers()} />;
}

function MemberRosterSkeleton() {
  return (
    <div aria-hidden className="flex max-w-3xl flex-col gap-4">
      <Skeleton className="h-11 w-32 md:h-9" />
      <Skeleton className="h-64" />
    </div>
  );
}
