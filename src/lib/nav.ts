import { CalendarDays, LayoutDashboard, Package, Settings, Users } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/members", label: "Members", icon: Users },
  { href: "/events", label: "Events", icon: CalendarDays },
  { href: "/resources", label: "Resources", icon: Package },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;
