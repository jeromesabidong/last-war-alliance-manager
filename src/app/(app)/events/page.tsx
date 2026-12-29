import { TrainFront } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function EventsPage() {
  return (
    <>
      <PageHeader title="Events" description="Alliance events, Duel schedule, Arms Race and Zombie Siege." />
      <div className="flex flex-col gap-8">
        <section>
          <h2 className="text-xl font-[650]">Train conductors</h2>
          <p className="mt-1 mb-4 text-muted-foreground">
            Who conducts the alliance train each day, and who they passed it to.
          </p>
          <Link href="/events/train-conductors" className={cn(buttonVariants({ variant: "outline" }))}>
            <TrainFront data-icon="inline-start" aria-hidden />
            Open calendar
          </Link>
        </section>
        <p className="text-muted-foreground">The event schedule will appear here.</p>
      </div>
    </>
  );
}
