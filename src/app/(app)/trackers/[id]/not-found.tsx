import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function TrackerNotFound() {
  return (
    <>
      <PageHeader title="Tracker not found" description="It may have been deleted." />
      <Link href="/trackers" className={cn(buttonVariants({ variant: "outline" }))}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Back to trackers
      </Link>
    </>
  );
}
