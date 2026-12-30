import { Clocks } from "@/components/clocks";
import { MemberDialog } from "@/components/member-dialog";
import { PageHeader } from "@/components/page-header";
import { SaveWeek } from "@/components/save-week";
import { WeekBoard } from "@/components/week-board";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" actions={<MemberDialog />} className="max-w-7xl" />
      <div className="flex max-w-7xl flex-col gap-8">
        {/* Sized by the space beside the sidebar, not the screen. */}
        <div className="@container">
          <div className="grid gap-4 border-y py-4 @2xl:grid-cols-2 @2xl:gap-8">
            <Clocks />
            <SaveWeek />
          </div>
        </div>
        <WeekBoard />
      </div>
    </>
  );
}
