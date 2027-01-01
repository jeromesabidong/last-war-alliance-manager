import { Suspense } from "react";
import { ImportMembersDialog } from "@/components/import-members-dialog";
import { MemberDialog } from "@/components/member-dialog";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getMembers } from "@/data/members";
import { MemberRoster } from "./member-roster";

export default function MembersPage() {
  return (
    <>
      <PageHeader
        title="Members"
        description="Open a member to log their trackers"
        actions={
          <>
            <ImportMembersDialog />
            <MemberDialog />
          </>
        }
        className="max-w-3xl"
      />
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
      <Skeleton className="h-18 md:h-16" />
      <Skeleton className="h-64" />
    </div>
  );
}
