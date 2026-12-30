import { Award, ChevronsUp, ChevronUp, Crown, Star, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Role } from "@/lib/roles";

/** Like military insignia: stripes, then a decoration, a star and a crown. */
export const RANK_ICONS: Record<Role, LucideIcon> = {
  R1: ChevronUp,
  R2: ChevronsUp,
  R3: Award,
  R4: Star,
  R5: Crown,
};

export function RankBadge({ role }: { role: Role }) {
  const Icon = RANK_ICONS[role];
  return (
    <Badge variant="outline" className="[&>svg]:size-4!">
      <Icon aria-hidden />
      {role}
    </Badge>
  );
}
