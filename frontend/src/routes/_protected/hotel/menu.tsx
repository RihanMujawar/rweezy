import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2, Tags, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { RoleGate } from "@/components/coming-soon";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_protected/hotel/menu")({
  component: HotelMenu,
});

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  image_url: string | null;
  is_available: boolean;
  is_veg: boolean;
  restaurant_id: string;
  prep_time_minutes?: number;
  is_special?: boolean;
  modifiers?: { name: string; price?: number }[] | string[] | string;
};

function HotelMenu() {
  const { user, roles } = useAuth();
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<MenuItem> | null>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [pricePercent, setPricePercent] = useState(10);

  const load = async (rid: string) => {
    const { restaurantId, items } = await api.hotel.getMenu();
    if (restaurantId) setRestaurantId(restaurantId);
    setItems((items as MenuItem[]) ?? []);
  };

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { restaurantId, items } = await api.hotel.getMenu();
      if (restaurantId) {
        setRestaurantId(restaurantId);
        setItems((items as MenuItem[]) ?? []);
      }
      setLoading(false);
    })();
  }, [user]);

  const save = async () => {
    if (!editing || !restaurantId) return;
    if (!editing.name || editing.price === undefined) {
      toast.error("Name and price are required");
      return;
    }
    const payload = {
      restaurant_id: restaurantId,
      name: editing.name,
      description: editing.description ?? null,
      price: Number(editing.price),
      category: editing.category ?? null,
      image_url: editing.image_url ?? null,
      is_available: editing.is_available ?? true,
      is_veg: editing.is_veg ?? true,
      prep_time_minutes: Number(editing.prep_time_minutes ?? 15),
      is_special: editing.is_special ?? false,
      modifiers:
        typeof editing.modifiers === "string"
          ? String(editing.modifiers)
              .split(",")
              .map((name) => ({ name: name.trim(), price: 0 }))
              .filter((modifier) => modifier.name)
          : (editing.modifiers ?? []),
    };
    try {
      if (editing.id) await api.hotel.updateMenuItem(editing.id, payload);
      else await api.hotel.createMenuItem(payload);
      toast.success("Saved");
      setOpen(false);
      setEditing(null);
      if (restaurantId) load(restaurantId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save item");
    }
  };

  const del = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    try {
      await api.hotel.deleteMenuItem(id);
      toast.success("Deleted");
      if (restaurantId) load(restaurantId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete item");
    }
  };

  const toggle = async (item: MenuItem) => {
    try {
      await api.hotel.toggleMenuItem(item.id, !item.is_available);
      if (restaurantId) load(restaurantId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update item");
    }
  };

  const categories = Array.from(
    new Set(items.map((item) => item.category).filter(Boolean) as string[]),
  );
  const visibleItems =
    categoryFilter === "all" ? items : items.filter((item) => item.category === categoryFilter);
  const selectedItems = visibleItems.filter((item) => selected.has(item.id));

  const toggleSelected = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const bulkAdjustPrices = async () => {
    const targets = selectedItems.length > 0 ? selectedItems : visibleItems;
    if (targets.length === 0) return toast.error("No items to update");
    const factor = 1 + pricePercent / 100;
    await Promise.all(
      targets.map((item) =>
        api.hotel.updateMenuItem(item.id, {
          price: Number((Number(item.price) * factor).toFixed(2)),
        }),
      ),
    );
    toast.success(`Updated ${targets.length} price${targets.length > 1 ? "s" : ""}`);
    setSelected(new Set());
    if (restaurantId) load(restaurantId);
  };

  const markSpecial = async (value: boolean) => {
    if (selectedItems.length === 0) return toast.error("Select menu items first");
    await Promise.all(
      selectedItems.map((item) => api.hotel.updateMenuItem(item.id, { is_special: value })),
    );
    toast.success(value ? "Added to specials" : "Removed from specials");
    setSelected(new Set());
    if (restaurantId) load(restaurantId);
  };

  return (
    <RoleGate
      allowed={["hotel_manager", "admin"]}
      hasAny={roles.includes("hotel_manager") || roles.includes("admin")}
    >
      <div className="page-shell mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Hotel operations</p>
            <h1 className="page-title mt-1">Menu</h1>
            <p className="page-subtitle">
              Manage dishes, pricing, availability, and daily specials.
            </p>
          </div>
          <Dialog
            open={open}
            onOpenChange={(o) => {
              setOpen(o);
              if (!o) setEditing(null);
            }}
          >
            <DialogTrigger asChild>
              <Button
                className="min-h-10"
                onClick={() => setEditing({ is_available: true, is_veg: true })}
                disabled={!restaurantId}
              >
                <Plus className="mr-2 h-4 w-4" /> Add item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing?.id ? "Edit menu item" : "New menu item"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={editing?.name ?? ""}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Dish name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={editing?.description ?? ""}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    placeholder="Short description"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Price (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={editing?.price ?? ""}
                      onChange={(e) =>
                        setEditing({ ...editing, price: parseFloat(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Input
                      value={editing?.category ?? ""}
                      onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                      placeholder="e.g. Starters"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    value={editing?.image_url ?? ""}
                    onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Prep minutes</Label>
                    <Input
                      type="number"
                      value={editing?.prep_time_minutes ?? 15}
                      onChange={(e) =>
                        setEditing({ ...editing, prep_time_minutes: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Modifiers</Label>
                    <Input
                      value={
                        Array.isArray(editing?.modifiers)
                          ? editing.modifiers
                              .map((modifier) =>
                                typeof modifier === "string" ? modifier : modifier.name,
                              )
                              .join(", ")
                          : (editing?.modifiers ?? "")
                      }
                      onChange={(e) => setEditing({ ...editing, modifiers: e.target.value })}
                      placeholder="Extra cheese, No onion"
                    />
                  </div>
                </div>
                <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                  <label className="flex items-center gap-2">
                    <Switch
                      checked={editing?.is_available ?? true}
                      onCheckedChange={(v) => setEditing({ ...editing, is_available: v })}
                    />
                    <span className="text-sm font-medium">Available</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Switch
                      checked={editing?.is_veg ?? true}
                      onCheckedChange={(v) => setEditing({ ...editing, is_veg: v })}
                    />
                    <span className="text-sm font-medium">Vegetarian</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Switch
                      checked={editing?.is_special ?? false}
                      onCheckedChange={(v) => setEditing({ ...editing, is_special: v })}
                    />
                    <span className="text-sm font-medium">Daily special</span>
                  </label>
                </div>
                <Button onClick={save} className="min-h-10 w-full">
                  Save item
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl border bg-muted/40" />
            ))}
          </div>
        ) : !restaurantId ? (
          <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
            <p className="font-medium">No restaurant assigned</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a restaurant in the dashboard first.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed bg-card p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
              <UtensilsCrossed className="h-7 w-7 text-primary" />
            </div>
            <p className="mt-4 font-semibold">No menu items yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first dish to start taking orders.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 surface-card p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Category
                  </span>
                  <Badge
                    variant={categoryFilter === "all" ? "default" : "secondary"}
                    className="cursor-pointer"
                    onClick={() => setCategoryFilter("all")}
                  >
                    All
                  </Badge>
                  {categories.map((category) => (
                    <Badge
                      key={category}
                      variant={categoryFilter === category ? "default" : "secondary"}
                      className="cursor-pointer"
                      onClick={() => setCategoryFilter(category)}
                    >
                      {category}
                    </Badge>
                  ))}
                  <span className="ml-1 hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                    <Tags className="h-3.5 w-3.5" /> Category names group menu sections.
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    type="number"
                    value={pricePercent}
                    onChange={(event) => setPricePercent(Number(event.target.value))}
                    className="h-9 w-20"
                    aria-label="Bulk price percentage"
                  />
                  <Button variant="outline" size="sm" className="h-9" onClick={bulkAdjustPrices}>
                    Adjust prices %
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9"
                    onClick={() => markSpecial(true)}
                  >
                    Mark special
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9"
                    onClick={() => markSpecial(false)}
                  >
                    Remove special
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span>
                  {visibleItems.length} item{visibleItems.length === 1 ? "" : "s"} shown
                </span>
                <span>{selected.size} selected</span>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="w-10"></TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead className="hidden md:table-cell">Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Prep</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleItems.map((item) => (
                    <TableRow key={item.id} className="group">
                      <TableCell>
                        <Checkbox
                          checked={selected.has(item.id)}
                          onCheckedChange={() => toggleSelected(item.id)}
                          aria-label={`Select ${item.name}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                                <UtensilsCrossed className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-medium">{item.name}</span>
                              {item.is_special && (
                                <Badge variant="secondary" className="text-[10px]">
                                  Special
                                </Badge>
                              )}
                              <span
                                className={`inline-block h-2 w-2 shrink-0 rounded-full ${item.is_veg ? "bg-emerald-500" : "bg-rose-500"}`}
                                title={item.is_veg ? "Vegetarian" : "Non-vegetarian"}
                              />
                            </div>
                            {item.description && (
                              <p className="mt-0.5 max-w-xs truncate text-xs text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {item.category || <span className="text-muted-foreground/50">—</span>}
                      </TableCell>
                      <TableCell className="font-semibold tabular-nums">
                        ₹{Number(item.price).toFixed(2)}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <button
                          type="button"
                          onClick={() => toggle(item)}
                          className="inline-flex items-center gap-2 rounded-md text-left"
                          title="Toggle availability"
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${item.is_available ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
                          />
                          <span
                            className={`text-sm ${item.is_available ? "text-foreground" : "text-muted-foreground"}`}
                          >
                            {item.is_available ? "Available" : "Unavailable"}
                          </span>
                        </button>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {item.prep_time_minutes ?? 15} min
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => {
                              setEditing(item);
                              setOpen(true);
                            }}
                            aria-label={`Edit ${item.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => del(item.id)}
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>
    </RoleGate>
  );
}
