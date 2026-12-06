import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  ClipboardList,
  MessageCircle,
  MoreHorizontal,
  RefreshCcw,
  ShoppingBag,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

export const Route = createFileRoute("/_protected/app/orders")({
  component: MyOrders,
});

type FoodOrder = {
  id: string;
  status: string;
  total: number;
  delivery_address: string;
  created_at: string;
  rider_id?: string | null;
  restaurants: { name: string } | null;
};
type GroceryOrder = {
  id: string;
  status: string;
  total: number;
  delivery_address: string;
  created_at: string;
  rider_id?: string | null;
  grocery_stores: { name: string } | null;
};
type Ride = {
  id: string;
  status: string;
  fare_estimate: number | null;
  pickup_address: string;
  drop_address: string;
  created_at: string;
  rider_id: string | null;
  vehicle_type: string | null;
};
type Pkg = {
  id: string;
  status: string;
  fare_estimate: number | null;
  pickup_address: string;
  drop_address: string;
  created_at: string;
  rider_id: string | null;
  package_size: string;
};

function statusBadgeClass(status: string) {
  switch (status) {
    case "pending":
    case "requested":
      return "border-border bg-muted text-muted-foreground";
    case "accepted":
    case "assigned":
      return "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300";
    case "preparing":
    case "picked_up":
    case "in_progress":
      return "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300";
    case "ready":
    case "on_the_way":
      return "border-teal-500/20 bg-teal-500/10 text-teal-700 dark:text-teal-300";
    case "delivered":
    case "completed":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "cancelled":
      return "border-destructive/20 bg-destructive/10 text-destructive dark:text-red-300";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

const ACTIVE = (s: string) => s !== "delivered" && s !== "completed" && s !== "cancelled";

function MyOrders() {
  const { user } = useAuth();
  const [food, setFood] = useState<FoodOrder[]>([]);
  const [grocery, setGrocery] = useState<GroceryOrder[]>([]);
  const [rides, setRides] = useState<Ride[]>([]);
  const [pkgs, setPkgs] = useState<Pkg[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = async () => {
      try {
        const { food, grocery, rides, packages } = await api.orders.getMine();
        if (!alive) return;
        const nextFood = (food as FoodOrder[]) ?? [];
        const nextGrocery = (grocery as GroceryOrder[]) ?? [];
        const nextRides = (rides as Ride[]) ?? [];
        const nextPkgs = (packages as Pkg[]) ?? [];
        setFood(nextFood);
        setGrocery(nextGrocery);
        setRides(nextRides);
        setPkgs(nextPkgs);
        setError(null);
      } catch (error) {
        if (!alive) return;
        setError(error instanceof Error ? error.message : "Failed to refresh orders");
      } finally {
        if (alive) setLoading(false);
      }
    };
    load();
    const timer = window.setInterval(load, 5000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [user]);

  const Empty = ({
    msg,
    cta,
    to,
  }: {
    msg: string;
    cta: string;
    to: "/app/food" | "/app/grocery" | "/app/ride" | "/app/package";
  }) => (
    <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
        <ShoppingBag className="h-7 w-7 text-primary" />
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">{msg}</h3>
      <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
        You haven't placed any orders in this category yet. Start exploring our services!
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link to={to}>{cta}</Link>
      </Button>
    </div>
  );

  const cancel = async (kind: "food" | "grocery" | "ride" | "package", id: string) => {
    const reason = window.prompt("Reason for cancellation?", "Changed my mind");
    if (reason === null) return;
    setCancelling(id);
    try {
      await api.orders.cancel(kind, id, reason);
      toast.success("Cancelled");
      const data = await api.orders.getMine();
      setFood((data.food as FoodOrder[]) ?? []);
      setGrocery((data.grocery as GroceryOrder[]) ?? []);
      setRides((data.rides as Ride[]) ?? []);
      setPkgs((data.packages as Pkg[]) ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel");
    } finally {
      setCancelling(null);
    }
  };

  const Card = ({
    title,
    status,
    sub,
    meta,
    amount,
    trackHref,
    reorderHref,
  }: {
    title: string;
    status: string;
    sub: string;
    meta: string;
    amount: string;
    trackHref?: { kind: "food" | "grocery" | "ride" | "package"; id: string };
    reorderHref?: "/app/food" | "/app/grocery" | "/app/ride" | "/app/package";
  }) => (
    <div className="rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/25 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold tracking-tight">{title}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{sub}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">{meta}</p>
        </div>
        <Badge variant="outline" className={`shrink-0 capitalize ${statusBadgeClass(status)}`}>
          {status.replaceAll("_", " ")}
        </Badge>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5">
        <span className="text-base font-bold tracking-tight">{amount}</span>
        <div className="flex flex-wrap items-center gap-2">
          {isMobile && trackHref ? (
            <Drawer>
              <DrawerTrigger asChild>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-11 w-11"
                  aria-label="Order actions"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Order actions</DrawerTitle>
                </DrawerHeader>
                <DrawerFooter>
                  {ACTIVE(status) && (
                    <Button asChild className="min-h-11">
                      <Link to="/app/track" search={{ id: trackHref.id, kind: trackHref.kind }}>
                        <ClipboardList className="mr-2 h-4 w-4" /> Track
                      </Link>
                    </Button>
                  )}
                  {ACTIVE(status) && (
                    <Button asChild variant="outline" className="min-h-11">
                      <Link to="/app/track" search={{ id: trackHref.id, kind: trackHref.kind }}>
                        <MessageCircle className="mr-2 h-4 w-4" /> Chat
                      </Link>
                    </Button>
                  )}
                  {reorderHref && (
                    <Button asChild variant="outline" className="min-h-11">
                      <Link to={reorderHref}>
                        <RefreshCcw className="mr-2 h-4 w-4" /> Reorder
                      </Link>
                    </Button>
                  )}
                  {ACTIVE(status) && (
                    <Button
                      variant="outline"
                      className="min-h-11 text-destructive hover:text-destructive"
                      disabled={cancelling === trackHref.id}
                      onClick={() => cancel(trackHref.kind, trackHref.id)}
                    >
                      Cancel
                    </Button>
                  )}
                  <DrawerClose asChild>
                    <Button variant="ghost" className="min-h-11">
                      Close
                    </Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          ) : (
            <>
              {trackHref && ACTIVE(status) && (
                <Button asChild size="sm" className="min-h-11">
                  <Link to="/app/track" search={{ id: trackHref.id, kind: trackHref.kind }}>
                    Track
                  </Link>
                </Button>
              )}
              {trackHref && ACTIVE(status) && (
                <Button asChild size="sm" variant="outline" className="min-h-11">
                  <Link to="/app/track" search={{ id: trackHref.id, kind: trackHref.kind }}>
                    Chat
                  </Link>
                </Button>
              )}
              {reorderHref && (
                <Button asChild size="sm" variant="outline" className="min-h-11">
                  <Link to={reorderHref}>Reorder</Link>
                </Button>
              )}
              {trackHref && ACTIVE(status) && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="min-h-11 text-destructive hover:text-destructive"
                  disabled={cancelling === trackHref.id}
                  onClick={() => cancel(trackHref.kind, trackHref.id)}
                >
                  Cancel
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      {ACTIVE(status) && (
        <p className="mt-2.5 text-xs text-muted-foreground">
          Cancellation is available before pickup or trip start.
        </p>
      )}
    </div>
  );

  return (
    <div className="page-shell mx-auto max-w-5xl">
      <div>
        <p className="eyebrow">Activity</p>
        <h1 className="page-title mt-1">My orders</h1>
        <p className="page-subtitle">
          Track active deliveries, revisit past orders, and reorder in a tap.
        </p>
      </div>
      {error && (
        <p className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {loading ? (
        <div className="mt-6 space-y-3">
          <Skeleton className="h-11 w-full max-w-md rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      ) : (
        <Tabs defaultValue="food" className="mt-6">
          <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl border bg-card p-1 shadow-sm sm:w-auto">
            <TabsTrigger value="food" className="min-h-9 rounded-lg px-3.5">
              Food ({food.length})
            </TabsTrigger>
            <TabsTrigger value="grocery" className="min-h-9 rounded-lg px-3.5">
              Grocery ({grocery.length})
            </TabsTrigger>
            <TabsTrigger value="rides" className="min-h-9 rounded-lg px-3.5">
              Rides ({rides.length})
            </TabsTrigger>
            <TabsTrigger value="packages" className="min-h-9 rounded-lg px-3.5">
              Packages ({pkgs.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="food">
            {food.length === 0 ? (
              <Empty msg="No food orders yet." cta="Start shopping" to="/app/food" />
            ) : (
              <div className="mt-4 space-y-3">
                {food.map((o) => (
                  <Card
                    key={o.id}
                    title={o.restaurants?.name ?? "Restaurant"}
                    status={o.status}
                    sub={o.delivery_address}
                    meta={new Date(o.created_at).toLocaleString()}
                    amount={`₹${Number(o.total).toFixed(0)}`}
                    trackHref={{ kind: "food", id: o.id }}
                    reorderHref="/app/food"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="grocery">
            {grocery.length === 0 ? (
              <Empty msg="No grocery orders yet." cta="Start shopping" to="/app/grocery" />
            ) : (
              <div className="mt-4 space-y-3">
                {grocery.map((o) => (
                  <Card
                    key={o.id}
                    title={o.grocery_stores?.name ?? "Store"}
                    status={o.status}
                    sub={o.delivery_address}
                    meta={new Date(o.created_at).toLocaleString()}
                    amount={`₹${Number(o.total).toFixed(0)}`}
                    trackHref={{ kind: "grocery", id: o.id }}
                    reorderHref="/app/grocery"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rides">
            {rides.length === 0 ? (
              <Empty msg="No rides yet." cta="Book a ride" to="/app/ride" />
            ) : (
              <div className="mt-4 space-y-3">
                {rides.map((o) => (
                  <Card
                    key={o.id}
                    title={`${(o.vehicle_type ?? "ride").toUpperCase()} ride`}
                    status={o.status}
                    sub={`${o.pickup_address} → ${o.drop_address}`}
                    meta={new Date(o.created_at).toLocaleString()}
                    amount={o.fare_estimate ? `₹${Number(o.fare_estimate).toFixed(0)}` : "—"}
                    trackHref={{ kind: "ride", id: o.id }}
                    reorderHref="/app/ride"
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="packages">
            {pkgs.length === 0 ? (
              <Empty msg="No packages yet." cta="Send a package" to="/app/package" />
            ) : (
              <div className="mt-4 space-y-3">
                {pkgs.map((o) => (
                  <Card
                    key={o.id}
                    title={`Package (${o.package_size})`}
                    status={o.status}
                    sub={`${o.pickup_address} → ${o.drop_address}`}
                    meta={new Date(o.created_at).toLocaleString()}
                    amount={o.fare_estimate ? `₹${Number(o.fare_estimate).toFixed(0)}` : "—"}
                    trackHref={{ kind: "package", id: o.id }}
                    reorderHref="/app/package"
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
