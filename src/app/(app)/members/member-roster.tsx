"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MemberDialog } from "@/components/member-dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Member } from "@/data/members";
import { ROLES, type Role } from "@/lib/roles";
import { searchByName } from "@/lib/search";

// Every role starts open, including one that gets its first member later.
const ALL_OPEN: Role[] = [...ROLES];

export function MemberRoster({ members }: { members: Member[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(ALL_OPEN);
  // Separate, so a search shows matches in collapsed roles and clearing it restores them.
  const [openInSearch, setOpenInSearch] = useState(ALL_OPEN);

  const searching = query.trim() !== "";
  const found = searchByName(members, query);
  const groups = ROLES.map((role) => ({
    role,
    members: found.filter((member) => member.role === role),
  })).filter((group) => group.members.length > 0);

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        {members.length > 0 && (
          <div className="flex min-w-48 flex-1 flex-col gap-2">
            <Label htmlFor="member-search">Search members</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="member-search"
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpenInSearch(ALL_OPEN);
                }}
                autoComplete="off"
                className="pl-9"
              />
            </div>
          </div>
        )}
        <MemberDialog />
      </div>
      <p role="status" className="wrap-anywhere text-muted-foreground empty:hidden">
        {searching &&
          (found.length === 0
            ? `No members match "${query.trim()}". Check the spelling or try part of the name.`
            : `${found.length} of ${members.length} members`)}
      </p>
      {members.length === 0 ? (
        <p className="text-muted-foreground">
          No members yet. Add your first member to start the roster.
        </p>
      ) : (
        <Accordion
          multiple
          value={searching ? openInSearch : open}
          onValueChange={searching ? setOpenInSearch : setOpen}
        >
          {groups.map(({ role, members }) => (
            <AccordionItem key={role} value={role}>
              <AccordionTrigger className="min-h-11 items-center">
                <span className="flex items-center gap-2">
                  <Badge variant="outline">{role}</Badge>
                  {role === "R5" && "Alliance officials"}
                  <span className="font-normal text-muted-foreground tabular-nums">
                    {members.length} {members.length === 1 ? "member" : "members"}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <MemberTable members={members} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}

function MemberTable({ members }: { members: Member[] }) {
  return (
    <Table>
      {/* The role above names each table, so the column headings are for screen readers only. */}
      <TableHeader className="sr-only">
        <TableRow>
          <TableHead>Member</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {members.map((member) => (
          <TableRow key={member.id}>
            <TableCell className="w-full whitespace-normal">
              <Link
                href={`/members/${member.id}`}
                className="flex min-h-11 items-center rounded-sm wrap-anywhere text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 md:min-h-9"
              >
                {member.name}
              </Link>
            </TableCell>
            <TableCell>
              <MemberDialog member={member} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
