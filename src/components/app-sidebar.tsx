"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { logout } from "@/app/login/actions";
import { SupportDialog } from "@/components/support-dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAV_ITEMS } from "@/lib/nav";

export function AppSidebar({ allianceName }: { allianceName: ReactNode }) {
  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-4 text-lg font-semibold">{allianceName}</SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main" className="p-2">
          {/* The path of a dynamic page is not known when its shell is prerendered. */}
          <Suspense fallback={<NavMenu />}>
            <CurrentNavMenu />
          </Suspense>
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <SupportDialog />
        <form action={logout}>
          <SidebarMenuButton type="submit">
            <LogOut aria-hidden />
            Log out
          </SidebarMenuButton>
        </form>
      </SidebarFooter>
    </Sidebar>
  );
}

function CurrentNavMenu() {
  return <NavMenu pathname={usePathname()} />;
}

/** Marks the current page's item, or none without a pathname. */
function NavMenu({ pathname }: { pathname?: string }) {
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarMenu className="gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
        return (
          <SidebarMenuItem key={href}>
            <SidebarMenuButton
              isActive={active}
              render={
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpenMobile(false)}
                />
              }
            >
              <Icon aria-hidden />
              {label}
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}
