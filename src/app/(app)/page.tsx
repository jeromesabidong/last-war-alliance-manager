import { PageHeader } from "@/components/page-header";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Alliance overview." />
      <p className="text-muted-foreground">Today&apos;s events and members who need attention will appear here.</p>
    </>
  );
}
