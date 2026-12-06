import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Trash2, MapPin, ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { RoleGate } from "@/components/coming-soon";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_protected/admin/grocery-stores")({
  component: AdminStores,
});

type Store = {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  town_name: string | null;
  pincode: string | null;
  image_url: string | null;
  manager_id: string | null;
  is_open: boolean;
};

function AdminStores() {
  const { roles } = useAuth();
  const [list, setList] = useState<Store[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const limit = 20;
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partial<Store>>({});

  const load = useCallback(async (nextPage: number) => {
    setRefreshing(true);
    try {
      const {
        stores,
        page: currentPage,
        hasNext: nextHasNext,
      } = await api.admin.getStores({
        page: nextPage,
        limit,
      });
      setList((stores as Store[]) ?? []);
      setPage(currentPage ?? nextPage);
      setHasNext(Boolean(nextHasNext));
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
      if (editing.id) await api.admin.updateStore(editing.id, payload);
      else await api.admin.createStore(payload);
      toast.success("Saved");
      setOpen(false);
      setEditing({});
      load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save store");
    }
  };

  const del = async (id: string) => {
    if (!confirm("Delete this store and all its items?")) return;
    try {
      await api.admin.deleteStore(id);
      if (list.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        load(page);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete store");
    }
  };

  return (
    <RoleGate allowed={["admin"]} hasAny={roles.includes("admin")}>
      <div className="page-shell mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Administration</p>
            <h1 className="page-title mt-1">Grocery stores</h1>
            <p className="page-subtitle">Manage grocery store listings and assigned managers.</p>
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
                <Plus className="mr-2 h-4 w-4" /> Add store
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing.id ? "Edit" : "New"} store</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Name</Label>
                  <Input
                    value={editing.name ?? ""}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="Store name"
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
                    placeholder="Paste user ID"
                  />
                </div>
                <Button onClick={save} className="w-full">
                  Save store
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-6 space-y-3">
          {list.length === 0 && (
            <div className="rounded-xl border border-dashed bg-card p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <ShoppingBasket className="h-6 w-6 text-primary" />
              </div>
              <p className="mt-3 text-sm font-medium">No grocery stores yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add a store to start listing grocery inventory.
              </p>
            </div>
          )}
          {list.map((r) => (
            <div
              key={r.id}
              className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="h-20 w-full shrink-0 overflow-hidden rounded-lg border bg-muted sm:h-16 sm:w-20">
                {r.image_url ? (
                  <img src={r.image_url} alt={r.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                    <ShoppingBasket className="h-6 w-6" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold">{r.name}</h3>
                  <Badge variant={r.is_open ? "secondary" : "outline"}>
                    <span
                      className={`mr-1.5 h-1.5 w-1.5 rounded-full ${r.is_open ? "bg-emerald-500" : "bg-muted-foreground"}`}
                    />
                    {r.is_open ? "Open" : "Closed"}
                  </Badge>
                </div>
                {r.address && (
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                    <span className="truncate">{r.address}</span>
                  </p>
                )}
                {(r.town_name || r.pincode) && (
                  <p className="mt-0.5 pl-[18px] text-xs text-muted-foreground">
                    {[r.town_name, r.pincode].filter(Boolean).join(" ")}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  Manager:{" "}
                  <span className={r.manager_id ? "font-medium text-foreground" : "italic"}>
                    {r.manager_id ?? "unassigned"}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 gap-2 sm:self-center">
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
          ))}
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
