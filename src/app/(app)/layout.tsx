import { AllianceName } from "@/components/alliance-name";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toast";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    // `open` pins the desktop sidebar; phones use the sheet.
    <SidebarProvider open>
      <AppSidebar allianceName={<AllianceName />} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b p-2 md:hidden">
          <SidebarTrigger size="icon" aria-label="Open navigation" />
          <div className="flex min-w-0 flex-1 font-semibold">
            <AllianceName />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}
