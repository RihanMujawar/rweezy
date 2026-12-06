import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "@/lib/location-context";
import { api } from "@/lib/api";
import { ArrowRight, MapPin, Search, ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_protected/app/grocery/")({
  component: GroceryStores,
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
};

type Location = {
  town_name?: string | null;
  pincode?: string | null;
};

function GroceryStores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(false);

  const { location: gpsLocation } = useLocation();

  useEffect(() => {
    api.catalog.getStores(gpsLocation || undefined).then(({ stores: data, location }) => {
      setStores((data as Store[]) ?? []);
      setLocation((location as Location | null) ?? null);
      setLoading(false);
    });
  }, [gpsLocation]);

  const filteredStores = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return stores.filter((store) => {
      const matchesStatus = !openOnly || store.is_open;
      const haystack = [
        store.name,
        store.description,
        store.address,
        store.town_name,
        store.pincode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!needle || haystack.includes(needle));
    });
  }, [openOnly, query, stores]);

  return (
    <div className="page-shell mx-auto max-w-7xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Grocery</p>
          <h1 className="page-title mt-1">Grocery stores</h1>
          <p className="page-subtitle flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            {location?.town_name && location?.pincode
              ? `Showing stores in ${location.town_name} ${location.pincode}.`
              : "Order daily essentials."}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/app/food">
            Order food
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border bg-card p-3 shadow-sm sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search stores, essentials, or areas"
            className="min-h-11 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
          />
        </div>
        <Button
          type="button"
          variant={openOnly ? "default" : "outline"}
          className="min-h-11"
          onClick={() => setOpenOnly((value) => !value)}
        >
          {openOnly ? "Open now" : "All stores"}
        </Button>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-xl border bg-card">
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : stores.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
            <ShoppingBasket className="h-7 w-7 text-primary" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {location?.town_name && location?.pincode
              ? "No grocery stores are available in your town and pincode yet."
              : "No stores yet."}
          </p>
          <Button asChild className="mt-4 min-h-11">
            <Link to="/app/food">Order food instead</Link>
          </Button>
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">No matches found</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another store, item, or area.</p>
          <Button variant="outline" className="mt-4 min-h-11" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStores.map((s) => (
            <Link
              key={s.id}
              to="/app/grocery/$storeId"
              params={{ storeId: s.id }}
              className="surface-card surface-interactive group overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                {s.image_url ? (
                  <img
                    src={s.image_url}
                    alt={s.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                    <ShoppingBasket className="h-10 w-10" />
                  </div>
                )}
                <Badge
                  variant={s.is_open ? "default" : "secondary"}
                  className="absolute right-3 top-3 border-0 bg-card/90 text-foreground shadow-sm backdrop-blur-sm"
                >
                  <span
                    className={`mr-1 h-1.5 w-1.5 rounded-full ${s.is_open ? "bg-emerald-500" : "bg-muted-foreground"}`}
                  />
                  {s.is_open ? "Open" : "Closed"}
                </Badge>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-bold tracking-tight transition-colors group-hover:text-primary">
                    {s.name}
                  </h3>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                {s.description && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {s.description}
                  </p>
                )}
                {s.address && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{s.address}</span>
                  </p>
                )}
                {(s.town_name || s.pincode) && (
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {[s.town_name, s.pincode].filter(Boolean).join(" ")}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
