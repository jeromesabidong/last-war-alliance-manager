import { PageHeader } from "@/components/page-header";
import { WeekBoard } from "@/components/week-board";

export default function EventsPage() {
  return (
    <>
      <PageHeader
        title="Events"
        description="Alliance Duel and the alliance train, day by day in server time"
      />
      <div className="max-w-7xl">
        <WeekBoard />
      </div>
    </>
  );
}
