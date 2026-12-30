import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
}) {
  return (
    <header className="mb-8">
      <h1 className="flex items-center gap-2 text-title font-bold">
        {icon}
        <span className="min-w-0 wrap-anywhere">{title}</span>
      </h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </header>
  );
}
