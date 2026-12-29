import { Zap } from "lucide-react";
import { MemberDialog } from "@/components/member-dialog";
import { Card, CardContent } from "@/components/ui/card";

export function QuickLinksCard({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardContent>
        <h2 className="flex items-center gap-2 text-muted-foreground">
          <Zap className="size-4 shrink-0" aria-hidden />
          Quick links
        </h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <MemberDialog />
        </div>
      </CardContent>
    </Card>
  );
}
