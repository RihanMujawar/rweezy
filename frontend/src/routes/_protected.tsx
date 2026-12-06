import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { AppModeProvider } from "@/lib/app-mode-context";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { ShellActions } from "@/components/shell-actions";
import { GlobalNotificationWatcher } from "@/components/global-notification-watcher";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_protected")({
  component: ProtectedLayout,
});

function useCurrentSection() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const segments = pathname.split("/").filter(Boolean);
  const section = segments[segments.length - 1] ?? "app";
  return section
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/^App$/, "Home");
}

function ProtectedLayout() {
  const { user, loading, roles } = useAuth();
  const navigate = useNavigate();
  const section = useCurrentSection();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/20 p-6">
        <div className="w-full max-w-md space-y-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppModeProvider roles={roles}>
        <GlobalNotificationWatcher />
        <div className="flex min-h-screen w-full bg-transparent">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col bg-transparent">
            <header className="sticky top-0 z-30 hidden h-14 items-center gap-3 border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl md:flex">
              <SidebarTrigger className="h-8 w-8 text-muted-foreground hover:text-foreground" />
              <div className="h-5 w-px bg-border" aria-hidden="true" />
              <div className="flex min-w-0 items-center gap-1.5 text-sm">
                <span className="hidden font-medium text-muted-foreground lg:inline">
                  Workspace
                </span>
                <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/60 lg:inline" />
                <span className="truncate font-semibold text-foreground">{section}</span>
              </div>
              <ShellActions />
            </header>
            <main className="min-h-0 flex-1 animate-fade-in-up bg-transparent pb-32 md:pb-0">
              <Outlet />
            </main>
            <MobileBottomNav />
          </div>
        </div>
      </AppModeProvider>
    </SidebarProvider>
  );
}
