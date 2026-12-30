import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMembers } from "@/data/members";
import { getMemberTrainDays, getTrainDays } from "@/data/train-days";
import { requireSession } from "@/lib/auth";
import { isMonth } from "@/lib/calendar";
import { serverDate } from "@/lib/time";
import { MAX_TRAIN_DAYS } from "@/lib/train";
import { ConductorSearch } from "./conductor-search";
import { HowToUse } from "./how-to-use";
import { TrainCalendar } from "./train-calendar";

type SearchParams = PageProps<"/events/train-conductors">["searchParams"];

// The search sits to the right once the calendar beside it still has room for names.
const LAYOUT = "grid max-w-7xl gap-8 xl:grid-cols-[minmax(0,1fr)_18rem]";

export default function TrainConductorsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <Link href="/events" className={buttonVariants({ variant: "ghost", className: "mb-2 -ml-2" })}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Events
      </Link>
      <PageHeader
        title="Train conductors"
        description={`Select up to ${MAX_TRAIN_DAYS} days, then choose an action. Days follow server time.`}
        actions={<HowToUse />}
        className="max-w-7xl"
      />
      <Suspense fallback={<TrainCalendarSkeleton />}>
        <TrainConductorsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function TrainConductorsContent({ searchParams }: { searchParams: SearchParams }) {
  await requireSession();
  const today = serverDate(new Date());
  const { month: asked, member: askedMember } = await searchParams;
  const month = isMonth(asked) ? asked : today.slice(0, 7);
  const [members, days] = await Promise.all([getMembers(), getTrainDays(month)]);
  const searched = members.find(({ id }) => id === askedMember) ?? null;
  const searchedDays = searched ? await getMemberTrainDays(searched.id) : [];
  return (
    <div className={LAYOUT}>
      {/* The key drops the selection when the month changes, so hidden days are never edited. */}
      <TrainCalendar
        key={month}
        month={month}
        today={today}
        members={members}
        days={days}
        searchedId={searched?.id}
      />
      <ConductorSearch
        month={month}
        today={today}
        members={members}
        searched={searched}
        days={searchedDays}
      />
    </div>
  );
}

function TrainCalendarSkeleton() {
  return (
    <div aria-hidden className={LAYOUT}>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-11 w-64 md:h-9" />
        <Skeleton className="h-96" />
      </div>
      <Skeleton className="h-16" />
    </div>
  );
}
