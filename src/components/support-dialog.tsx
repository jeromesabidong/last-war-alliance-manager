"use client";

import { ExternalLink, Heart, X } from "lucide-react";
import { useRef } from "react";
import { CopyButton } from "@/components/copy-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SidebarMenuButton } from "@/components/ui/sidebar";

const KO_FI_URL = "https://ko-fi.com/jrvs47556/tip";

/** Shows where the Ko-fi link goes before the visitor leaves the app. */
export function SupportDialog() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  return (
    <Dialog>
      <DialogTrigger render={<SidebarMenuButton />}>
        <Heart aria-hidden />
        Support me
      </DialogTrigger>
      <DialogContent initialFocus={linkRef}>
        <DialogHeader>
          <DialogTitle>Support me</DialogTitle>
          <DialogDescription>
            If this app helps your alliance, you can support my work on Ko-fi. The button
            below leaves this app and opens the Ko-fi website in a new tab.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label htmlFor="support-url">Web address you will visit</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            {/* Read-only, not disabled: a disabled field cannot be selected or focused. */}
            <Input
              id="support-url"
              type="url"
              readOnly
              value={KO_FI_URL}
              onFocus={(event) => event.currentTarget.select()}
              className="bg-muted text-muted-foreground dark:bg-muted"
            />
            <CopyButton text={KO_FI_URL} label="Copy" about="Ko-fi address" copied="Address copied" />
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            <X data-icon="inline-start" aria-hidden />
            Cancel
          </DialogClose>
          <a
            ref={linkRef}
            href={KO_FI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants()}
          >
            <ExternalLink data-icon="inline-start" aria-hidden />
            Open Ko-fi
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
