import { DuelCard } from "@/components/duel-card";
import { PageHeader } from "@/components/page-header";
import { QuickLinksCard } from "@/components/quick-links-card";
import { SaveWeekCard } from "@/components/save-week-card";
import { TimeCard } from "@/components/time-card";
import { TrainCard } from "@/components/train-card";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="flex flex-col gap-8">
        {/* Cards fill each row before wrapping. Sized by the space beside the sidebar, not the screen. */}
        <div className="@container">
          <div className="grid gap-4 @2xl:grid-cols-12">
            <TimeCard className="@2xl:col-span-6" />
            <SaveWeekCard className="@2xl:col-span-6" />
            <QuickLinksCard className="@2xl:col-span-12" />
            <TrainCard className="@2xl:col-span-12" />
            <DuelCard className="@2xl:col-span-12" />
          </div>
        </div>
        <p className="text-muted-foreground">Members who need attention will appear here.</p>
      </div>
    </>
  );
}
