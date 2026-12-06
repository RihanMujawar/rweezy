import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { RoleGate } from "@/components/coming-soon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AlertTriangle, Clock, ShoppingBag, Store, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_protected/grocery-admin/")({
  component: GroceryDashboard,
});

type Store = {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  town_name: string | null;
  pincode: string | null;
  image_url: string | null;
  is_open: boolean;
  delivery_radius_km: number;
};

function GroceryDashboard() {
  const { user, roles } = useAuth();
  const [store, setStore] = useState<Store | null>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, today: 0 });
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<Store>>({ is_open: true });
  const [saving, setSaving] = useState(false);
  const [alerts, setAlerts] = useState<{ lowStock: unknown[]; expiringSoon: unknown[] }>({
    lowStock: [],
    expiringSoon: [],
  });

  const load = useCallback(async () => {
    if (!user) return;
    const { store: s, stats } = await api.groceryAdmin.getDashboard();
    setStore((s as Store | null) ?? null);
    if (s) setForm(s as Store);
    setStats(stats);
    api.groceryAdmin
      .getAlerts()
      .then(setAlerts)
      .catch(() => setAlerts({ lowStock: [], expiringSoon: [] }));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!user) return;
    if (!form.name?.trim()) return toast.error("Store name is required");
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description ?? null,
      address: form.address ?? null,
      town_name: form.town_name ?? null,
      pincode: form.pincode ?? null,
      image_url: form.image_url ?? null,
      is_open: form.is_open ?? true,
      delivery_radius_km: Number(form.delivery_radius_km ?? 25),
      manager_id: user.id,
    };
    try {
      await api.groceryAdmin.saveStore({
        ...payload,
        id: store?.id,
      });
      toast.success(store ? "Store updated" : "Store created");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save store");
    } finally {
      setSaving(false);
    }
  };

  return (
    <RoleGate
      allowed={["grocery_manager", "admin"]}
      hasAny={roles.includes("grocery_manager") || roles.includes("admin")}
    >
      <div className="page-shell mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Grocery operations</p>
            <h1 className="page-title mt-1">Store dashboard</h1>
            <p className="page-subtitle">
              {store
                ? `Manage ${store.name}, inventory, and order fulfillment.`
                : "Set up your store to start receiving grocery orders."}
            </p>
          </div>
          {store && (
            <div className="inline-flex items-center gap-2 self-start rounded-full border bg-card px-3 py-1.5 text-sm shadow-sm">
              <span
                className={`h-2 w-2 rounded-full ${store.is_open ? "bg-emerald-500" : "bg-muted-foreground/50"}`}
              />
              <span className="font-medium">{store.is_open ? "Open for orders" : "Closed"}</span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="metric-card animate-pulse">
                <div className="h-4 w-24 rounded bg-muted" />
                <div className="mt-3 h-8 w-16 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {store && (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="metric-card">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-muted-foreground">Total orders</p>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <ShoppingBag className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold tracking-tight">{stats.total}</p>
                    <p className="mt-1 text-xs text-muted-foreground">All-time order volume</p>
                  </div>
                  <div className="metric-card">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-muted-foreground">Active orders</p>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                        <Clock className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold tracking-tight">{stats.pending}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Needs attention now</p>
                  </div>
                  <div className="metric-card">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-muted-foreground">Today</p>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                        <TrendingUp className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold tracking-tight">{stats.today}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Orders received today</p>
                  </div>
                </div>

                {(alerts.lowStock.length > 0 || alerts.expiringSoon.length > 0) && (
                  <div className="mt-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm dark:border-amber-900/60 dark:bg-amber-950/30">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                      <p className="font-semibold text-amber-900 dark:text-amber-100">
                        Inventory alerts
                      </p>
                      <div className="mt-1 space-y-0.5 text-amber-800 dark:text-amber-200/90">
                        {alerts.lowStock.length > 0 && (
                          <p>{alerts.lowStock.length} item(s) at or below low-stock threshold.</p>
                        )}
                        {alerts.expiringSoon.length > 0 && (
                          <p>{alerts.expiringSoon.length} item(s) expiring within 7 days.</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="surface-card p-6">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Store className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                      {store ? "Store details" : "Create your store"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {store
                        ? "Update the information customers see when shopping."
                        : "Add your store details to start managing items and orders."}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="store-name">Store name</Label>
                    <Input
                      id="store-name"
                      value={form.name ?? ""}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Fresh Mart"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="store-description">Description</Label>
                    <Textarea
                      id="store-description"
                      value={form.description ?? ""}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Short description of your store"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="store-address">Address</Label>
                    <Input
                      id="store-address"
                      value={form.address ?? ""}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Street address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-town">Town name</Label>
                    <Input
                      id="store-town"
                      value={form.town_name ?? ""}
                      onChange={(e) => setForm({ ...form, town_name: e.target.value })}
                      placeholder="Town / city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-pincode">Pincode</Label>
                    <Input
                      id="store-pincode"
                      inputMode="numeric"
                      value={form.pincode ?? ""}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      placeholder="e.g. 560001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-image">Image URL</Label>
                    <Input
                      id="store-image"
                      value={form.image_url ?? ""}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="store-radius">Delivery radius (km)</Label>
                    <Input
                      id="store-radius"
                      type="number"
                      min="1"
                      max="100"
                      value={form.delivery_radius_km ?? 25}
                      onChange={(e) =>
                        setForm({ ...form, delivery_radius_km: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-3">
                    <Switch
                      checked={form.is_open ?? true}
                      onCheckedChange={(v) => setForm({ ...form, is_open: v })}
                    />
                    <div>
                      <span className="text-sm font-medium">Open for orders</span>
                      <p className="text-xs text-muted-foreground">
                        Customers can place orders when enabled.
                      </p>
                    </div>
                  </label>
                  <Button onClick={save} disabled={saving} className="min-h-10 sm:min-w-40">
                    {saving ? "Saving..." : store ? "Save changes" : "Create store"}
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="surface-card p-5">
                  <h3 className="font-semibold">Setup checklist</h3>
                  <ul className="mt-4 space-y-3 text-sm">
                    <li className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${form.name?.trim() ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
                      />
                      <span
                        className={form.name?.trim() ? "text-foreground" : "text-muted-foreground"}
                      >
                        Store name and details added
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${form.town_name?.trim() && form.pincode?.trim() ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
                      />
                      <span
                        className={
                          form.town_name?.trim() && form.pincode?.trim()
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }
                      >
                        Service area configured
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${store ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
                      />
                      <span className={store ? "text-foreground" : "text-muted-foreground"}>
                        Store profile created
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl border border-dashed bg-muted/20 p-5">
                  <p className="text-sm font-medium">Next steps</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    After saving your store, add inventory items and manage incoming grocery orders
                    from the navigation.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </RoleGate>
  );
}
