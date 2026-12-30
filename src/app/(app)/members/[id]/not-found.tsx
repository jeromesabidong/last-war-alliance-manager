import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function MemberNotFound() {
  return (
    <>
      <PageHeader title="Member not found" description="Check the roster for their name." />
      <Link href="/members" className={cn(buttonVariants({ variant: "outline" }))}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Back to members
      </Link>
    </>
  );
}
