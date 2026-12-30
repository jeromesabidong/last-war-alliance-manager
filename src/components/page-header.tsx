import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  icon,
  actions,
  className,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Buttons beside the title, or below it on phones. */
  actions?: ReactNode;
  /** Use the width of the content below, so the buttons line up with its edge. */
  className?: string;
}) {
  return (
    <header className={cn("mb-8 flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="min-w-0">
      <h1 className="flex items-center gap-2 text-title font-semibold">
        {icon}
        <span className="min-w-0 wrap-anywhere">{title}</span>
      </h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
