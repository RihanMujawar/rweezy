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
import { Building2, Clock, ShoppingBag, Store, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_protected/hotel/")({
  component: HotelDashboard,
});

type Restaurant = {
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

function HotelDashboard() {
  const { user, roles } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [stats, setStats] = useState({ total: 0, pending: 0, today: 0 });
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Partial<Restaurant>>({ is_open: true });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const { restaurant: r, stats } = await api.hotel.getDashboard();
    setRestaurant((r as Restaurant | null) ?? null);
    if (r) setForm(r as Restaurant);
    setStats(stats);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!user) return;
    if (!form.name?.trim()) return toast.error("Restaurant name is required");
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
      await api.hotel.saveRestaurant({
        ...payload,
        id: restaurant?.id,
      });
      toast.success(restaurant ? "Restaurant updated" : "Restaurant created");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save restaurant");
    } finally {
      setSaving(false);
    }
  };

  return (
    <RoleGate
      allowed={["hotel_manager", "admin"]}
      hasAny={roles.includes("hotel_manager") || roles.includes("admin")}
    >
      <div className="page-shell mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Hotel operations</p>
            <h1 className="page-title mt-1">Restaurant dashboard</h1>
            <p className="page-subtitle">
              {restaurant
                ? `Manage ${restaurant.name}, orders, and service availability.`
                : "Set up your restaurant to start receiving orders."}
            </p>
          </div>
          {restaurant && (
            <div className="inline-flex items-center gap-2 self-start rounded-full border bg-card px-3 py-1.5 text-sm shadow-sm">
              <span
                className={`h-2 w-2 rounded-full ${restaurant.is_open ? "bg-emerald-500" : "bg-muted-foreground/50"}`}
              />
              <span className="font-medium">
                {restaurant.is_open ? "Open for orders" : "Closed"}
              </span>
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
            {restaurant && (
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
            )}

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <div className="surface-card p-6">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Store className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">
                      {restaurant ? "Restaurant details" : "Create your restaurant"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {restaurant
                        ? "Update the information customers see when ordering."
                        : "Add your restaurant details to start managing menu items and orders."}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="restaurant-name">Restaurant name</Label>
                    <Input
                      id="restaurant-name"
                      value={form.name ?? ""}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Spice Garden"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="restaurant-description">Description</Label>
                    <Textarea
                      id="restaurant-description"
                      value={form.description ?? ""}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Short description of your cuisine and specialties"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="restaurant-address">Address</Label>
                    <Input
                      id="restaurant-address"
                      value={form.address ?? ""}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Street address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-town">Town name</Label>
                    <Input
                      id="restaurant-town"
                      value={form.town_name ?? ""}
                      onChange={(e) => setForm({ ...form, town_name: e.target.value })}
                      placeholder="Town / city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-pincode">Pincode</Label>
                    <Input
                      id="restaurant-pincode"
                      inputMode="numeric"
                      value={form.pincode ?? ""}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      placeholder="e.g. 560001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-image">Image URL</Label>
                    <Input
                      id="restaurant-image"
                      value={form.image_url ?? ""}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-radius">Delivery radius (km)</Label>
                    <Input
                      id="restaurant-radius"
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
                    {saving ? "Saving..." : restaurant ? "Save changes" : "Create restaurant"}
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="surface-card p-5">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold">Operations checklist</h3>
                  </div>
                  <ul className="mt-4 space-y-3 text-sm">
                    <li className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${form.name?.trim() ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
                      />
                      <span
                        className={form.name?.trim() ? "text-foreground" : "text-muted-foreground"}
                      >
                        Restaurant name and details added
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
                        className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${form.image_url?.trim() ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
                      />
                      <span
                        className={
                          form.image_url?.trim() ? "text-foreground" : "text-muted-foreground"
                        }
                      >
                        Cover image added
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${restaurant ? "bg-emerald-500" : "bg-muted-foreground/30"}`}
                      />
                      <span className={restaurant ? "text-foreground" : "text-muted-foreground"}>
                        Restaurant profile created
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="rounded-xl border border-dashed bg-muted/20 p-5">
                  <p className="text-sm font-medium">Next steps</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    After saving your restaurant, add menu items and monitor incoming orders from
                    the hotel navigation.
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
