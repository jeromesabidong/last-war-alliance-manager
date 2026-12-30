"use client";

import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showToast } from "@/lib/toast";

/** Copies plain text, such as an announcement to paste into the game. */
export function CopyButton({
  text,
  label,
  about,
  copied,
  className,
}: {
  text: string;
  label: string;
  /** What the details are about, for screen readers. */
  about: string;
  /** Shown once it worked. */
  copied: string;
  className?: string;
}) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(copied);
    } catch (error) {
      // Browsers only allow copying on HTTPS or localhost, and people can block it.
      console.error("Copying failed", error);
      showToast("Details not copied. Allow clipboard access in your browser and try again.", "error");
    }
  };
  return (
    <Button variant="outline" onClick={copy} className={className}>
      <Copy data-icon="inline-start" aria-hidden />
      {label}
      <span className="sr-only"> for {about}</span>
    </Button>
  );
}
