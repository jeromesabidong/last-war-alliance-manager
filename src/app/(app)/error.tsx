"use client";

import { RotateCw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-start gap-4">
      <div>
        <h1 className="text-title font-semibold">This page didn&apos;t load</h1>
        <p className="mt-1 text-muted-foreground">
          The database may be unavailable. Try again in a moment.
        </p>
      </div>
      <Button onClick={() => retry()}>
        <RotateCw data-icon="inline-start" aria-hidden />
        Try again
      </Button>
    </div>
  );
}
