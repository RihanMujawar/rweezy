import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, ShieldOff, ShieldCheck, MapPin, Store } from "lucide-react";
import { toast } from "sonner";
import { RoleGate } from "@/components/coming-soon";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_protected/admin/restaurants")({
  component: AdminRestaurants,
});

type Restaurant = {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  town_name: string | null;
  pincode: string | null;
  image_url: string | null;
  manager_id: string | null;
  is_open: boolean;
  created_at: string;
};

type Profile = { id: string; full_name: string | null };
type RoleRow = { user_id: string; role: string };

function AdminRestaurants() {
  const { roles } = useAuth();
  const [list, setList] = useState<Restaurant[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [managerRoles, setManagerRoles] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const limit = 20;
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Restaurant>>({});
  const [orderCounts, setOrderCounts] = useState<Record<string, number>>({});

  const load = useCallback(async (nextPage: number) => {
    setRefreshing(true);
    try {
      const {
        restaurants: rests,
        profiles: profs,
        roles: rRoles,
        orders,
        page: currentPage,
        hasNext: nextHasNext,
      } = await api.admin.getRestaurants({ page: nextPage, limit });
      setList((rests as Restaurant[]) ?? []);
      setPage(currentPage ?? nextPage);
      setHasNext(Boolean(nextHasNext));
      const profMap: Record<string, Profile> = {};
      (profs as Profile[] | null)?.forEach((p) => (profMap[p.id] = p));
      setProfiles(profMap);
      setManagerRoles(new Set((rRoles as RoleRow[] | null)?.map((r) => r.user_id) ?? []));
      const counts: Record<string, number> = {};
      (orders as { restaurant_id: string }[] | null)?.forEach((o) => {
        counts[o.restaurant_id] = (counts[o.restaurant_id] ?? 0) + 1;
      });
      setOrderCounts(counts);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [load, page]);

  const save = async () => {
    if (!editing.name) return toast.error("Name required");
    const payload = {
      name: editing.name,
      description: editing.description ?? null,
      address: editing.address ?? null,
      town_name: editing.town_name ?? null,
      pincode: editing.pincode ?? null,
      image_url: editing.image_url ?? null,
      manager_id: editing.manager_id || null,
      is_open: editing.is_open ?? true,
    };
    try {
      if (editing.id) await api.admin.updateRestaurant(editing.id, payload);
      else await api.admin.createRestaurant(payload);
      toast.success("Saved");
      setOpen(false);
      setEditing({});
      load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save restaurant");
    }
  };

  const del = async (id: string) => {
    if (!confirm("Delete this restaurant and all its menu items?")) return;
    try {
      await api.admin.deleteRestaurant(id);
      if (list.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        load(page);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete restaurant");
    }
  };

  const toggleOpen = async (r: Restaurant) => {
    try {
      await api.admin.toggleRestaurant(r.id, !r.is_open);
      toast.success(`Restaurant ${!r.is_open ? "activated" : "deactivated"}`);
      load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update restaurant");
    }
  };

  const revokeManager = async (r: Restaurant) => {
    if (!r.manager_id) return;
    if (!confirm(`Revoke hotel_manager role from this user and unassign from "${r.name}"?`)) return;
    try {
      await api.admin.revokeRestaurantManager(r.id, r.manager_id);
      toast.success("Manager access revoked");
      load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to revoke manager");
    }
  };

  const grantManager = async (uid: string) => {
    const restaurantId = list.find((restaurant) => restaurant.manager_id === uid)?.id;
    if (!restaurantId) return;
    try {
      await api.admin.grantRestaurantManager(restaurantId, uid);
      toast.success("Manager role granted");
      load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to grant manager role");
    }
  };

  return (
    <RoleGate allowed={["admin"]} hasAny={roles.includes("admin")}>
      <div className="page-shell mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Administration</p>
            <h1 className="page-title mt-1">Restaurants</h1>
            <p className="page-subtitle">
              Manage restaurant listings, availability, and hotel manager access.
            </p>
            {refreshing && <p className="mt-1 text-xs text-muted-foreground">Refreshing list...</p>}
          </div>
          <Dialog
            open={open}
            onOpenChange={(o) => {
              setOpen(o);
              if (!o) setEditing({});
            }}
          >
            <DialogTrigger asChild>
              <Button onClick={() => setEditing({ is_open: true })}>
                <Plus className="mr-2 h-4 w-4" /> Add restaurant
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing.id ? "Edit" : "New"} restaurant</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Name</Label>
                  <Input
                    value={editing.name ?? ""}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Restaurant name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Textarea
                    value={editing.description ?? ""}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    placeholder="Short description"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Address</Label>
                  <Input
                    value={editing.address ?? ""}
                    onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                    placeholder="Street address"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Town name</Label>
                    <Input
                      value={editing.town_name ?? ""}
                      onChange={(e) => setEditing({ ...editing, town_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Pincode</Label>
                    <Input
                      inputMode="numeric"
                      value={editing.pincode ?? ""}
                      onChange={(e) => setEditing({ ...editing, pincode: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Image URL</Label>
                  <Input
                    value={editing.image_url ?? ""}
                    onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Manager user ID</Label>
                  <Input
                    value={editing.manager_id ?? ""}
                    onChange={(e) => setEditing({ ...editing, manager_id: e.target.value })}
                    placeholder="Paste user ID from Users page"
                  />
                  <p className="text-xs text-muted-foreground">
                    Optional. Assign a hotel manager by user ID.
                  </p>
                </div>
                <div className="flex items-center justify-between rounded-lg border bg-muted/20 px-3 py-3">
                  <div>
                    <Label className="text-sm">Active listing</Label>
                    <p className="text-xs text-muted-foreground">Visible and open for orders.</p>
                  </div>
                  <Switch
                    checked={editing.is_open ?? true}
                    onCheckedChange={(v) => setEditing({ ...editing, is_open: v })}
                  />
                </div>
                <Button onClick={save} className="w-full">
                  Save restaurant
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-6 space-y-3">
          {list.length === 0 && (
            <div className="rounded-xl border border-dashed bg-card p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Store className="h-6 w-6 text-primary" />
              </div>
              <p className="mt-3 text-sm font-medium">No restaurants yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first restaurant to get started.
              </p>
            </div>
          )}
          {list.map((r) => {
            const manager = r.manager_id ? profiles[r.manager_id] : null;
            const managerHasRole = r.manager_id ? managerRoles.has(r.manager_id) : false;
            return (
              <div key={r.id} className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="h-20 w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:w-28">
                    {r.image_url ? (
                      <img src={r.image_url} alt={r.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                        <Store className="h-7 w-7" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold">{r.name}</h3>
                      <Badge variant={r.is_open ? "secondary" : "outline"}>
                        <span
                          className={`mr-1.5 h-1.5 w-1.5 rounded-full ${r.is_open ? "bg-emerald-500" : "bg-muted-foreground"}`}
                        />
                        {r.is_open ? "Active" : "Inactive"}
                      </Badge>
                      <Badge variant="outline" className="tabular-nums">
                        {orderCounts[r.id] ?? 0} orders
                      </Badge>
                    </div>
                    {r.description && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                        {r.description}
                      </p>
                    )}
                    {r.address && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>{r.address}</span>
                      </p>
                    )}
                    {(r.town_name || r.pincode) && (
                      <p className="mt-1 pl-[18px] text-xs text-muted-foreground">
                        {[r.town_name, r.pincode].filter(Boolean).join(" ")}
                      </p>
                    )}
                    <div className="mt-2 text-xs text-muted-foreground">
                      Manager:{" "}
                      {manager ? (
                        <>
                          <span className="font-medium text-foreground">
                            {manager.full_name || "(no name)"}
                          </span>
                          {!managerHasRole && (
                            <span className="ml-2 font-medium text-amber-600">
                              No hotel_manager role
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="italic">unassigned</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border bg-muted/20 px-3 py-2 sm:flex-col sm:items-end sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
                    <span className="text-xs font-medium text-muted-foreground sm:sr-only">
                      Status
                    </span>
                    <div className="flex items-center gap-2">
                      <Switch checked={r.is_open} onCheckedChange={() => toggleOpen(r)} />
                      <span className="text-xs text-muted-foreground">
                        {r.is_open ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(r);
                      setOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  {r.manager_id && !managerHasRole && (
                    <Button variant="outline" size="sm" onClick={() => grantManager(r.manager_id!)}>
                      <ShieldCheck className="mr-1.5 h-4 w-4" /> Grant manager role
                    </Button>
                  )}
                  {r.manager_id && (
                    <Button variant="outline" size="sm" onClick={() => revokeManager(r)}>
                      <ShieldOff className="mr-1.5 h-4 w-4" /> Revoke manager
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => del(r.id)}
                  >
                    <Trash2 className="mr-1.5 h-4 w-4" /> Delete
                  </Button>
                </div>
              </div>
            );
          })}
          <div className="flex items-center justify-between rounded-xl border bg-card p-3 shadow-sm">
            <div className="text-sm text-muted-foreground">
              Page <span className="font-medium text-foreground">{page}</span> · 20 per request
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || refreshing}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!hasNext || refreshing}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}
