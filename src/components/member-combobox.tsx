"use client";

import { Badge } from "@/components/ui/badge";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import type { Member } from "@/data/members";
import { searchByName } from "@/lib/search";

type FieldProps = { id: string; members: Member[]; invalid?: boolean; describedBy?: string };

const matching = {
  itemToStringLabel: (member: Member) => member.name,
  isItemEqualToValue: (a: Member, b: Member) => a.id === b.id,
  filter: (member: Member, query: string) => searchByName([member], query).length > 0,
};

/** Picks one member by typing part of the name. */
export function MemberCombobox({
  id,
  members,
  value,
  onChange,
  invalid,
  describedBy,
  clearable = false,
}: FieldProps & {
  value: Member | null;
  onChange: (member: Member | null) => void;
  clearable?: boolean;
}) {
  return (
    <Combobox items={members} value={value} onValueChange={onChange} autoHighlight {...matching}>
      <ComboboxInput
        id={id}
        showClear={clearable}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
      <ComboboxContent>
        <MemberOptions />
      </ComboboxContent>
    </Combobox>
  );
}

/** Picks up to `max` members. The others cannot be chosen once it is full. */
export function MembersCombobox({
  id,
  members,
  value,
  onChange,
  max,
  invalid,
  describedBy,
}: FieldProps & { value: Member[]; onChange: (members: Member[]) => void; max: number }) {
  const anchor = useComboboxAnchor();
  const full = value.length >= max;
  return (
    <Combobox
      multiple
      items={members}
      value={value}
      onValueChange={(next: Member[]) => next.length <= max && onChange(next)}
      autoHighlight
      {...matching}
    >
      <ComboboxChips ref={anchor}>
        {value.map((member) => (
          <ComboboxChip key={member.id} aria-label={member.name} removeLabel={`Remove ${member.name}`}>
            <span className="truncate">{member.name}</span>
          </ComboboxChip>
        ))}
        <ComboboxChipsInput
          id={id}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
        />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <MemberOptions
          isDisabled={(member) => full && !value.some(({ id }) => id === member.id)}
        />
      </ComboboxContent>
    </Combobox>
  );
}

function MemberOptions({ isDisabled }: { isDisabled?: (member: Member) => boolean }) {
  return (
    <>
      <ComboboxEmpty>No members match. Try part of the name.</ComboboxEmpty>
      <ComboboxList>
        {(member: Member) => (
          <ComboboxItem key={member.id} value={member} disabled={isDisabled?.(member)}>
            <span className="min-w-0 flex-1 wrap-anywhere">{member.name}</span>
            <Badge variant="outline">{member.role}</Badge>
          </ComboboxItem>
        )}
      </ComboboxList>
    </>
  );
}
