import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { RoleGate } from "@/components/coming-soon";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import {
  Bell,
  BellOff,
  ClipboardList,
  IndianRupee,
  PackageCheck,
  Phone,
  Map as MapIcon,
  MessageSquare,
} from "lucide-react";
import { useAlertsPreference } from "@/hooks/use-alerts-preference";
import { OrdersMap, MapOrder } from "@/components/orders-map";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChatPanel } from "@/components/chat-panel";

export const Route = createFileRoute("/_protected/grocery-admin/orders")({
  component: GroceryOrders,
});

type Order = {
  id: string;
  status: string;
  total: number;
  delivery_address: string;
  delivery_lat?: number;
  delivery_lng?: number;
  notes: string | null;
  created_at: string;
  profiles?: { full_name: string; phone?: string | null };
  grocery_order_items: { id: string; name: string; quantity: number; price: number }[];
};

const NEXT: Record<string, string | null> = {
  pending: "accepted",
  accepted: "preparing",
  preparing: "ready",
  ready: null,
};

const todayKey = new Date().toDateString();
const isToday = (date: string) => new Date(date).toDateString() === todayKey;

function GroceryOrders() {
  const { user, roles } = useAuth();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [history, setHistory] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const { alertsEnabled, setAlertsEnabled } = useAlertsPreference();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("active");
  const [mapFilter, setMapFilter] = useState<string>("all");
  const [chatOrder, setChatOrder] = useState<Order | null>(null);

  const load = useCallback(async () => {
    const { orders } = await api.groceryAdmin.getOrders();
    setOrders((orders as Order[]) ?? []);
    setLoading(false);
  }, []);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const { orders } = await api.groceryAdmin.getHistory();
      setHistory((orders as Order[]) ?? []);
    } catch (error) {
      toast.error("Failed to load order history");
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { storeId: sid, orders } = await api.groceryAdmin.getOrders();
      if (sid) {
        setStoreId(sid);
        setOrders((orders as Order[]) ?? []);
      }
      setLoading(false);
    })();
    const timer = window.setInterval(load, 12000);
    return () => window.clearInterval(timer);
  }, [user, load]);

  useEffect(() => {
    if (activeTab === "history") loadHistory();
  }, [activeTab, loadHistory]);

  const advance = async (order: Order) => {
    const next = NEXT[order.status];
    if (!next) return;
    try {
      await api.groceryAdmin.advanceOrder(order.id, next);
      toast.success(`Marked as ${next}`);
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update order");
    }
  };

  const bulkAdvance = async (next: string) => {
    const targets = orders.filter((order) => selected.has(order.id) && NEXT[order.status] === next);
    if (targets.length === 0) return toast.error(`Select orders that can move to ${next}`);
    await Promise.all(targets.map((order) => api.groceryAdmin.advanceOrder(order.id, next)));
    toast.success(`Updated ${targets.length} order${targets.length > 1 ? "s" : ""}`);
    setSelected(new Set());
    load();
  };

  const toggleSelected = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const todayOrders = orders.filter((order) => isToday(order.created_at));
  const pendingOrders = orders.filter((order) => order.status === "pending");
  const acceptedOrders = orders.filter((order) => order.status === "accepted");
  const preparingOrders = orders.filter((order) => order.status === "preparing");
  const readyOrders = orders.filter((order) => order.status === "ready");
  const todaySales = todayOrders.reduce((sum, order) => sum + Number(order.total), 0);
  const pickList = orders
    .filter((order) => ["accepted", "preparing"].includes(order.status))
    .flatMap((order) =>
      order.grocery_order_items.map((item) => ({
        ...item,
        orderId: order.id,
      })),
    );

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case "delivered":
      case "completed":
        return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300";
      case "cancelled":
        return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300";
      case "pending":
      case "accepted":
      case "preparing":
        return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300";
      case "ready":
        return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300";
      default:
        return "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300";
    }
  };

  const renderOrderCard = (o: Order, showActions: boolean) => (
    <div key={o.id} className="surface-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {showActions && (
            <Checkbox
              checked={selected.has(o.id)}
              onCheckedChange={() => toggleSelected(o.id)}
              aria-label={`Select order ${o.id.slice(0, 8)}`}
              className="mt-1"
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={statusBadgeClass(o.status)}>
                {o.status}
              </Badge>
              <span className="text-xs text-muted-foreground">#{o.id.slice(0, 8)}</span>
              {o.profiles?.full_name && (
                <span className="text-sm font-medium">{o.profiles.full_name}</span>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(o.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-semibold tabular-nums">₹{Number(o.total).toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">
            {o.grocery_order_items.length} item{o.grocery_order_items.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mt-3 rounded-lg bg-muted/30 px-3 py-2">
        <ul className="space-y-1 text-sm">
          {o.grocery_order_items.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-3">
              <span className="text-foreground">
                <span className="text-muted-foreground">{i.quantity} ×</span> {i.name}
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">
                ₹{Number(i.price).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 space-y-1 text-sm text-muted-foreground">
        <p className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0">📍</span>
          <span>{o.delivery_address}</span>
        </p>
        {o.notes && (
          <p className="flex items-start gap-2">
            <span className="mt-0.5 shrink-0">📝</span>
            <span>{o.notes}</span>
          </p>
        )}
      </div>

      {showActions && (
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
          {NEXT[o.status] && (
            <Button size="sm" className="min-h-9" onClick={() => advance(o)}>
              Mark as {NEXT[o.status]}
            </Button>
          )}
          {o.profiles?.phone ? (
            <Button size="sm" variant="outline" className="min-h-9" asChild>
              <a href={`tel:${o.profiles.phone}`}>
                <Phone className="mr-2 h-4 w-4" /> Call customer
              </a>
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="min-h-9 opacity-50 cursor-not-allowed"
              disabled
            >
              <Phone className="mr-2 h-4 w-4" /> Phone number unavailable
            </Button>
          )}
          <Button size="sm" variant="outline" className="min-h-9" onClick={() => setChatOrder(o)}>
            <MessageSquare className="mr-2 h-4 w-4" /> Chat
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="min-h-9 text-muted-foreground"
            onClick={() => {
              navigator.clipboard?.writeText(
                "Hi, we are packing your grocery order now. We will contact you if an item needs substitution.",
              );
              toast.success("Quick reply copied");
            }}
          >
            Copy substitution reply
          </Button>
        </div>
      )}
    </div>
  );

  const renderOrderList = (list: Order[], showActions = true) =>
    list.length === 0 ? (
      <div className="mt-6 rounded-xl border border-dashed bg-card p-10 text-center">
        <PackageCheck className="mx-auto h-8 w-8 text-muted-foreground/40" />
        <p className="mt-3 font-medium">No orders in this queue</p>
        <p className="mt-1 text-sm text-muted-foreground">
          New orders will appear here automatically.
        </p>
      </div>
    ) : (
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {list.map((o) => renderOrderCard(o, showActions))}
      </div>
    );

  const mapOrders: MapOrder[] = orders
    .filter((o) => o.delivery_lat && o.delivery_lng)
    .filter((o) => mapFilter === "all" || o.status === mapFilter)
    .map((o) => ({
      id: o.id,
      lat: o.delivery_lat!,
      lng: o.delivery_lng!,
      customerName: o.profiles?.full_name,
      status: o.status,
      total: o.total,
      items: o.grocery_order_items,
      type: "grocery",
    }));

  return (
    <RoleGate
      allowed={["grocery_manager", "admin"]}
      hasAny={roles.includes("grocery_manager") || roles.includes("admin")}
    >
      <div className="page-shell mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Grocery operations</p>
            <h1 className="page-title mt-1">Grocery orders</h1>
            <p className="page-subtitle">
              Track orders, manage packing, and coordinate deliveries. Auto-refreshes every 12
              seconds.
            </p>
          </div>
          <Button
            variant="outline"
            className="min-h-10 self-start"
            onClick={() => setAlertsEnabled((value) => !value)}
          >
            {alertsEnabled ? (
              <Bell className="mr-2 h-4 w-4" />
            ) : (
              <BellOff className="mr-2 h-4 w-4" />
            )}
            {alertsEnabled ? "Alerts on" : "Alerts off"}
          </Button>
        </div>
        {loading ? (
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="metric-card">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">Today orders</p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ClipboardList className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight">{todayOrders.length}</p>
                <p className="mt-1 text-xs text-muted-foreground">Received today</p>
              </div>
              <div className="metric-card">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">Today sales</p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                    <IndianRupee className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight">₹{todaySales.toFixed(0)}</p>
                <p className="mt-1 text-xs text-muted-foreground">Gross order value</p>
              </div>
              <div className="metric-card">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">New orders</p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                    <Bell className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight">{pendingOrders.length}</p>
                <p className="mt-1 text-xs text-muted-foreground">Awaiting acceptance</p>
              </div>
              <div className="metric-card">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-muted-foreground">Pick list items</p>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600">
                    <PackageCheck className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-bold tracking-tight">{pickList.length}</p>
                <p className="mt-1 text-xs text-muted-foreground">Items to pack now</p>
              </div>
            </div>

            {selected.size > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3 shadow-sm">
                <span className="mr-2 text-sm font-medium">{selected.size} selected</span>
                <Button size="sm" className="h-9" onClick={() => bulkAdvance("accepted")}>
                  Accept selected
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9"
                  onClick={() => bulkAdvance("preparing")}
                >
                  Start packing
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9"
                  onClick={() => bulkAdvance("ready")}
                >
                  Mark packed
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-9 text-muted-foreground"
                  onClick={() => setSelected(new Set())}
                >
                  Clear
                </Button>
              </div>
            )}

            <TabsList className="mt-6 flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl bg-muted/60 p-1">
              <TabsTrigger value="active" className="rounded-lg px-3 py-2">
                Active ({orders.length})
              </TabsTrigger>
              <TabsTrigger value="map" className="rounded-lg px-3 py-2">
                <MapIcon className="mr-1.5 h-4 w-4" /> Map
              </TabsTrigger>
              <TabsTrigger value="new" className="rounded-lg px-3 py-2">
                New ({pendingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="accepted" className="rounded-lg px-3 py-2">
                Accepted ({acceptedOrders.length})
              </TabsTrigger>
              <TabsTrigger value="preparing" className="rounded-lg px-3 py-2">
                Packing ({preparingOrders.length})
              </TabsTrigger>
              <TabsTrigger value="ready" className="rounded-lg px-3 py-2">
                Ready ({readyOrders.length})
              </TabsTrigger>
              <TabsTrigger value="pick" className="rounded-lg px-3 py-2">
                Pick list ({pickList.length})
              </TabsTrigger>
              <TabsTrigger value="today" className="rounded-lg px-3 py-2">
                Today ({todayOrders.length})
              </TabsTrigger>
              <TabsTrigger value="history" className="rounded-lg px-3 py-2">
                History ({history.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">{renderOrderList(orders)}</TabsContent>
            <TabsContent value="map">
              <div className="mt-4 surface-card p-4">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold">Delivery locations</h3>
                    <p className="text-sm text-muted-foreground">
                      Active orders with a delivery location.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["all", "pending", "accepted", "preparing", "ready"].map((status) => (
                      <Button
                        key={status}
                        size="sm"
                        variant={mapFilter === status ? "default" : "outline"}
                        className="h-8 capitalize"
                        onClick={() => setMapFilter(status)}
                      >
                        {status === "pending" ? "New" : status === "preparing" ? "Packing" : status}
                      </Button>
                    ))}
                  </div>
                </div>
                <OrdersMap orders={mapOrders} height={600} />
              </div>
            </TabsContent>
            <TabsContent value="new">{renderOrderList(pendingOrders)}</TabsContent>
            <TabsContent value="accepted">{renderOrderList(acceptedOrders)}</TabsContent>
            <TabsContent value="preparing">{renderOrderList(preparingOrders)}</TabsContent>
            <TabsContent value="ready">{renderOrderList(readyOrders)}</TabsContent>
            <TabsContent value="pick">
              {pickList.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed bg-card p-10 text-center">
                  <PackageCheck className="mx-auto h-8 w-8 text-muted-foreground/40" />
                  <p className="mt-3 font-medium">Nothing to pick right now</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Accepted and packing orders will build a pick list here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 surface-card overflow-hidden">
                  <div className="border-b bg-muted/30 px-4 py-3">
                    <h3 className="font-semibold">Pick list</h3>
                    <p className="text-sm text-muted-foreground">
                      Check off items as you pack them.
                    </p>
                  </div>
                  <div className="divide-y">
                    {pickList.map((item) => (
                      <label
                        key={`${item.orderId}-${item.id}`}
                        className="flex min-h-12 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/20"
                      >
                        <Checkbox aria-label={`Picked ${item.name}`} />
                        <span className="font-medium">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="ml-auto rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                          Order {item.orderId.slice(0, 8)}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
            <TabsContent value="today">{renderOrderList(todayOrders)}</TabsContent>

            <TabsContent value="history">
              {loadingHistory ? (
                <div className="mt-4 space-y-3">
                  <Skeleton className="h-28 w-full rounded-xl" />
                  <Skeleton className="h-28 w-full rounded-xl" />
                </div>
              ) : history.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed bg-card p-10 text-center">
                  <p className="font-medium">No order history yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Completed, delivered, and cancelled orders will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg border bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
                    Showing completed, delivered, and cancelled orders.
                  </div>
                  <div className="grid gap-4 xl:grid-cols-2">
                    {history
                      .filter((o) => ["completed", "delivered", "cancelled"].includes(o.status))
                      .map((o) => renderOrderCard(o, false))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}

        <Dialog open={!!chatOrder} onOpenChange={(open) => !open && setChatOrder(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                Order chat {chatOrder ? `#${chatOrder.id.slice(0, 8)}` : ""}
              </DialogTitle>
            </DialogHeader>
            {chatOrder && (
              <ChatPanel
                kind="grocery"
                serviceId={chatOrder.id}
                title={`Chat with ${chatOrder.profiles?.full_name || "Customer"}`}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </RoleGate>
  );
}
