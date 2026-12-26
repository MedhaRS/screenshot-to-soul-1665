import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ClipboardPlus,
  HeartHandshake,
  LayoutDashboard,
  Table2,
  Workflow,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const items = [
  { title: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { title: "Personnel Data Input", to: "/data-input", icon: ClipboardPlus },
  { title: "Risk Assessment", to: "/assessment", icon: Activity },
  { title: "Wellness Recommendations", to: "/recommendations", icon: HeartHandshake },
  { title: "Personnel Records", to: "/records", icon: Table2 },
  { title: "System Workflow", to: "/workflow", icon: Workflow },
] as const;

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (router) => router.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-3 px-1 py-2">
          <BrandLogo className="h-9 w-9 shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-sidebar-accent-foreground">
                Personnel Welfare
              </p>
              <p className="truncate text-xs text-sidebar-foreground/70">Stress monitoring system</p>
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Monitoring</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={pathname === item.to} tooltip={item.title}>
                    <Link to={item.to} onClick={() => setOpenMobile(false)}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter>
          <p className="rounded-lg bg-sidebar-accent/60 p-3 text-xs leading-relaxed text-sidebar-foreground/80">
            Academic prototype using fictional demonstration data. Not a medical diagnostic tool.
          </p>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
