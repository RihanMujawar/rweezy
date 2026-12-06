import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "@/lib/location-context";
import { api } from "@/lib/api";
import { ArrowRight, MapPin, Search, Store, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ManualLocationDialog } from "@/components/manual-location-dialog";

export const Route = createFileRoute("/_protected/app/food/")({
  component: FoodList,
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
};

type Location = {
  town_name?: string | null;
  pincode?: string | null;
};

function FoodList() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [location, setLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(false);

  const {
    location: gpsLocation,
    address: locationAddress,
    detectLocation,
    needsManualEntry,
    setNeedsManualEntry,
  } = useLocation();

  useEffect(() => {
    if (!gpsLocation) {
      detectLocation().catch(() => {
        // The location context opens the manual picker when browser GPS is unavailable.
      });
    }
  }, []);

  useEffect(() => {
    const selectedLocation = gpsLocation
      ? { ...gpsLocation, townName: locationAddress }
      : undefined;
    api.catalog.getRestaurants(selectedLocation).then(({ restaurants: data, location }) => {
      setRestaurants((data as Restaurant[]) ?? []);
      setLocation((location as Location | null) ?? null);
      setLoading(false);
    });
  }, [gpsLocation, locationAddress]);

  const filteredRestaurants = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return restaurants.filter((restaurant) => {
      const matchesStatus = !openOnly || restaurant.is_open;
      const haystack = [
        restaurant.name,
        restaurant.description,
        restaurant.address,
        restaurant.town_name,
        restaurant.pincode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!needle || haystack.includes(needle));
    });
  }, [openOnly, query, restaurants]);

  return (
    <div className="page-shell mx-auto max-w-7xl">
      <ManualLocationDialog open={needsManualEntry} onOpenChange={setNeedsManualEntry} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Food delivery</p>
          <h1 className="page-title mt-1">Restaurants near you</h1>
          <p className="page-subtitle flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            {location?.town_name && location?.pincode
              ? `Showing restaurants in ${location.town_name} ${location.pincode}.`
              : "Pick a place to order from."}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/app/grocery">
            Shop groceries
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
            placeholder="Search restaurants, cuisines, or areas"
            className="min-h-11 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
          />
        </div>
        <Button
          type="button"
          variant={openOnly ? "default" : "outline"}
          className="min-h-11"
          onClick={() => setOpenOnly((value) => !value)}
        >
          {openOnly ? "Open now" : "All restaurants"}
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
      ) : restaurants.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
            <Store className="h-7 w-7 text-primary" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {location?.town_name && location?.pincode
              ? "No restaurants are available in your town and pincode yet."
              : "No restaurants yet. An admin needs to add some."}
          </p>
          <Button asChild className="mt-4 min-h-11">
            <Link to="/app/grocery">Shop groceries instead</Link>
          </Button>
        </div>
      ) : filteredRestaurants.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">No matches found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another restaurant, cuisine, or area.
          </p>
          <Button variant="outline" className="mt-4 min-h-11" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRestaurants.map((r) => (
            <Link
              key={r.id}
              to="/app/food/$restaurantId"
              params={{ restaurantId: r.id }}
              className="surface-card surface-interactive group overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                {r.image_url ? (
                  <img
                    src={r.image_url}
                    alt={r.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                    <UtensilsCrossed className="h-10 w-10" />
                  </div>
                )}
                <Badge
                  variant={r.is_open ? "default" : "secondary"}
                  className="absolute right-3 top-3 border-0 bg-card/90 text-foreground shadow-sm backdrop-blur-sm"
                >
                  <span
                    className={`mr-1 h-1.5 w-1.5 rounded-full ${r.is_open ? "bg-emerald-500" : "bg-muted-foreground"}`}
                  />
                  {r.is_open ? "Open" : "Closed"}
                </Badge>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-bold tracking-tight transition-colors group-hover:text-primary">
                    {r.name}
                  </h3>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                {r.description && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {r.description}
                  </p>
                )}
                {r.address && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{r.address}</span>
                  </p>
                )}
                {(r.town_name || r.pincode) && (
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {[r.town_name, r.pincode].filter(Boolean).join(" ")}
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
