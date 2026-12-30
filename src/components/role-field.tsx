import { RANK_ICONS } from "@/components/rank-badge";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ROLES, ROLE_TITLES, isRole, type Role } from "@/lib/roles";

const LOWEST_FIRST = [...ROLES].reverse();

/** Picks one role. There is always one selected. */
export function RoleField({
  id,
  value,
  onChange,
}: {
  id: string;
  value: Role;
  onChange: (role: Role) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-base leading-none">
        <span id={`${id}-label`} className="font-medium">
          Role
        </span>
        <span role="status" className="text-muted-foreground">
          {[value, ROLE_TITLES[value]].filter(Boolean).join(" · ")}
        </span>
      </div>
      <input type="hidden" name="role" value={value} />
      <ToggleGroup
        aria-labelledby={`${id}-label`}
        variant="outline"
        value={[value]}
        // Empty when the selected role is pressed again, which keeps it.
        onValueChange={([next]) => isRole(next) && onChange(next)}
        className="grid w-full grid-cols-5"
      >
        {LOWEST_FIRST.map((role) => {
          const Icon = RANK_ICONS[role];
          const title = ROLE_TITLES[role];
          return (
            <ToggleGroupItem
              key={role}
              value={role}
              aria-label={title ? `${role}, ${title}` : role}
              className="h-16 w-full flex-col"
            >
              <Icon className="size-5" aria-hidden />
              {role}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
}
