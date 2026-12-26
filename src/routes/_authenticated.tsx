import { Outlet, createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut } from "lucide-react";
import { AppSidebar } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { getAuthState, signOut } from "@/lib/welfare.functions";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const { signedIn } = await getAuthState();
    if (!signedIn) throw redirect({ to: "/" });
  },
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const signOutFn = useServerFn(signOut);
  const logout = useMutation({
    mutationFn: signOutFn,
    onSuccess: async () => {
      queryClient.clear();
      await navigate({ to: "/" });
    },
  });

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-card/95 px-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger className="shrink-0" />
              <p className="truncate text-sm font-medium text-muted-foreground">
                Stress and Welfare Monitoring ·{" "}
                <span className="text-accent-foreground">Demonstration prototype</span>
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout.mutate({})}
              disabled={logout.isPending}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl space-y-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
