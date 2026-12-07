import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth, type AppRole } from "@/lib/auth-context";
import { useAppMode } from "@/lib/app-mode-context";
import { useMemo } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/brand";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Bike,
  Package,
  ShoppingBasket,
  User,
  ClipboardList,
  Store,
  Truck,
  Users,
  Shield,
  LogOut,
  BriefcaseBusiness,
  LifeBuoy,
  ChevronRight,
} from "lucide-react";

type NavItem = { title: string; url: string; icon: typeof User; roles?: AppRole[] };

const customerNav: NavItem[] = [
  { title: "Home", url: "/app", icon: LayoutDashboard },
  { title: "Food", url: "/app/food", icon: UtensilsCrossed },
  { title: "Grocery", url: "/app/grocery", icon: ShoppingBasket },
  { title: "Ride", url: "/app/ride", icon: Bike },
  { title: "Package", url: "/app/package", icon: Package },
  { title: "My orders", url: "/app/orders", icon: ClipboardList },
  { title: "Profile", url: "/app/profile", icon: User },
  { title: "Help", url: "/app/support", icon: LifeBuoy },
];

const hotelNav: NavItem[] = [
  { title: "Hotel dashboard", url: "/hotel", icon: LayoutDashboard },
  { title: "Menu", url: "/hotel/menu", icon: UtensilsCrossed },
  { title: "Orders", url: "/hotel/orders", icon: ClipboardList },
];

const groceryNav: NavItem[] = [
  { title: "Store dashboard", url: "/grocery-admin", icon: LayoutDashboard },
  { title: "Items", url: "/grocery-admin/items", icon: ShoppingBasket },
  { title: "Orders", url: "/grocery-admin/orders", icon: ClipboardList },
];

const deliveryNav: NavItem[] = [
  { title: "Available jobs", url: "/delivery", icon: Truck },
  { title: "Active", url: "/delivery/active", icon: ClipboardList },
];

const riderNav: NavItem[] = [
  { title: "Available rides", url: "/rider", icon: Bike },
  { title: "Active", url: "/rider/active", icon: ClipboardList },
];

const allInOneNav: NavItem[] = [
  { title: "All-in-One Dashboard", url: "/all-in-one-partner", icon: Truck },
];

const adminNav: NavItem[] = [
  { title: "Admin", url: "/admin", icon: Shield },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Restaurants", url: "/admin/restaurants", icon: Store },
  { title: "Grocery stores", url: "/admin/grocery-stores", icon: ShoppingBasket },
];

export function AppSidebar() {
  const { roles, user, signOut } = useAuth();
  const { mode, setMode } = useAppMode();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (url: string) => path === url || (url !== "/app" && path.startsWith(`${url}/`));

  const businessGroups = useMemo(() => {
    const next: { label: string; items: NavItem[] }[] = [];
    if (roles.includes("hotel_manager")) next.push({ label: "Hotel manager", items: hotelNav });
    if (roles.includes("grocery_manager"))
      next.push({ label: "Grocery manager", items: groceryNav });
    if (roles.includes("delivery_boy")) next.push({ label: "Delivery", items: deliveryNav });
    if (roles.includes("rider")) next.push({ label: "Rider", items: riderNav });
    if (roles.includes("all_in_one_partner"))
      next.push({ label: "All-in-One Partner", items: allInOneNav });
    if (roles.includes("admin")) next.push({ label: "Admin", items: adminNav });
    return next;
  }, [roles]);
  const hasBusinessMode = businessGroups.length > 0;

  const groups: { label: string; items: NavItem[] }[] =
    mode === "business" && hasBusinessMode
      ? businessGroups
      : [{ label: "Customer", items: customerNav }];

  const displayName = user?.email?.split("@")[0] || "Account";

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border bg-sidebar"
      style={{ background: "var(--sidebar)" }}
    >
      <SidebarHeader className="gap-3 border-b border-sidebar-border/70 p-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 outline-none ring-sidebar-ring focus-visible:ring-2"
          aria-label="Rweezy home"
        >
          <BrandMark />
          <span className="flex min-w-0 flex-col leading-none group-data-[collapsible=icon]:hidden">
            <span className="text-[1.05rem] font-extrabold tracking-tight">Rweezy</span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Super app
            </span>
          </span>
        </Link>
        {hasBusinessMode && (
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-sidebar-border bg-muted/60 p-1 group-data-[collapsible=icon]:hidden">
            <Button
              type="button"
              size="sm"
              variant={mode === "customer" ? "default" : "ghost"}
              className="h-7 rounded-md px-2 text-[11px] font-semibold shadow-none"
              onClick={() => setMode("customer")}
            >
              <User className="mr-1 h-3 w-3" />
              Customer
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === "business" ? "default" : "ghost"}
              className="h-7 rounded-md px-2 text-[11px] font-semibold shadow-none"
              onClick={() => setMode("business")}
            >
              <BriefcaseBusiness className="mr-1 h-3 w-3" />
              Business
            </Button>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent className="px-1 py-2">
        {groups.map((g) => (
          <SidebarGroup key={g.label} className="p-2">
            <SidebarGroupLabel className="px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
              {g.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {g.items.map((item) => {
                  const active = isActive(item.url);
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className={cn(
                          "relative h-9 rounded-lg px-2.5 text-[13px] font-medium text-foreground/75 transition-colors",
                          "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                          active &&
                            "bg-sidebar-accent font-semibold text-sidebar-accent-foreground shadow-none",
                        )}
                      >
                        {active && (
                          <span
                            className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                        )}
                        <Link to={item.url} className="flex items-center gap-2.5">
                          <item.icon
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active ? "text-primary" : "text-muted-foreground",
                            )}
                          />
                          <span className="truncate">{item.title}</span>
                          <ChevronRight
                            className={cn(
                              "ml-auto h-3.5 w-3.5 opacity-0 transition-opacity",
                              active ? "opacity-60" : "group-hover/menu-item:opacity-40",
                            )}
                          />
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/70 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-1 py-1 group-data-[collapsible=icon]:hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold uppercase text-primary">
            {displayName.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-foreground">{displayName}</div>
            <div className="truncate text-[10px] text-muted-foreground">{user?.email}</div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className="h-9 w-full justify-start rounded-lg px-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="font-medium group-data-[collapsible=icon]:hidden">Sign out</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
