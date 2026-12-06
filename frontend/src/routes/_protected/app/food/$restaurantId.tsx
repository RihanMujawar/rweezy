import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  UtensilsCrossed,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useFoodCart } from "@/lib/food-cart";
import { toast } from "sonner";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_protected/app/food/$restaurantId")({
  component: RestaurantPage,
});

type Restaurant = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  address?: string | null;
};
type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  is_available: boolean;
  is_veg: boolean;
};

function RestaurantPage() {
  const { restaurantId } = Route.useParams();
  const navigate = useNavigate();
  const cart = useFoodCart();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.catalog.getRestaurant(restaurantId).then(({ restaurant, items }) => {
      setRestaurant((restaurant as Restaurant | null) ?? null);
      setItems((items as MenuItem[]) ?? []);
      setLoading(false);
    });
  }, [restaurantId]);

  const itemQty = (id: string) => cart.items.find((i) => i.id === id)?.quantity ?? 0;

  const addItem = (item: MenuItem) => {
    if (cart.restaurantId && cart.restaurantId !== restaurantId) {
      toast.message("Cart cleared", {
        description: "You can only order from one restaurant at a time.",
      });
    }
    cart.add({ id: item.id, name: item.name, price: Number(item.price), restaurantId });
  };

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      const haystack = [item.name, item.description, item.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return item.is_available && (!needle || haystack.includes(needle));
    });
  }, [items, query]);

  if (loading) {
    return (
      <div className="page-shell mx-auto max-w-7xl space-y-4">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <div className="grid gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }
  if (!restaurant) {
    return (
      <div className="page-shell mx-auto max-w-7xl">
        <div className="rounded-xl border border-dashed bg-card p-10 text-center">
          <p className="font-semibold">Restaurant not found.</p>
          <Button asChild variant="outline" className="mt-4 min-h-11">
            <Link to="/app/food">Back to restaurants</Link>
          </Button>
        </div>
      </div>
    );
  }

  const cartCount = cart.items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="page-shell mx-auto max-w-7xl">
      <Link
        to="/app/food"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All restaurants
      </Link>

      <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="relative h-40 bg-muted sm:h-52">
          {restaurant.image_url ? (
            <img
              src={restaurant.image_url}
              alt={restaurant.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-background to-muted text-primary/40">
              <UtensilsCrossed className="h-12 w-12" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
              Restaurant
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {restaurant.name}
            </h1>
            {restaurant.description && (
              <p className="mt-1 max-w-2xl text-sm text-white/80 line-clamp-2">
                {restaurant.description}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t bg-card px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {restaurant.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span className="line-clamp-1">{restaurant.address}</span>
              </span>
            )}
            <Badge variant="secondary" className="font-medium">
              {items.filter((i) => i.is_available).length} items
            </Badge>
          </div>
          {cartCount > 0 && cart.restaurantId === restaurantId && (
            <Button
              className="min-h-11 sm:w-auto"
              onClick={() => navigate({ to: "/app/food/checkout" })}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              View cart ({cartCount}) · ₹{cart.total().toFixed(0)}
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-3 rounded-xl border bg-card p-3 shadow-sm sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search menu items"
            className="min-h-11 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="hidden items-center px-3 text-sm text-muted-foreground sm:flex">
          {filteredItems.length} result{filteredItems.length === 1 ? "" : "s"}
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
              <UtensilsCrossed className="h-7 w-7 text-primary" />
            </div>
            <p className="mt-4 font-medium text-foreground">No items available right now</p>
            <p className="mt-1 text-sm">Please check back a little later.</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card p-10 text-center">
            <p className="font-semibold">No menu matches</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different item name or category.
            </p>
            <Button variant="outline" className="mt-4 min-h-11" onClick={() => setQuery("")}>
              Clear search
            </Button>
          </div>
        ) : (
          filteredItems.map((item) => {
            const qty = itemQty(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/20 sm:flex-row sm:items-center"
              >
                <div className="relative h-28 w-full flex-shrink-0 overflow-hidden rounded-lg bg-muted sm:h-24 sm:w-24">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                      <UtensilsCrossed className="h-7 w-7" />
                    </div>
                  )}
                  <span
                    title={item.is_veg ? "Vegetarian" : "Non-Vegetarian"}
                    className={`absolute left-2 top-2 inline-flex h-4 w-4 items-center justify-center rounded-sm border bg-white ${item.is_veg ? "border-green-600" : "border-red-600"}`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${item.is_veg ? "bg-green-600" : "bg-red-600"}`}
                    />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold tracking-tight">{item.name}</h3>
                      {item.category && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{item.category}</p>
                      )}
                    </div>
                    <p className="shrink-0 text-base font-bold tracking-tight">
                      ₹{Number(item.price).toFixed(0)}
                    </p>
                  </div>
                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">{restaurant.name}</p>
                    {qty === 0 ? (
                      <Button size="sm" className="min-h-10 px-5" onClick={() => addItem(item)}>
                        Add
                      </Button>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-lg border bg-background p-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => cart.setQty(item.id, qty - 1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-7 text-center text-sm font-semibold">{qty}</span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          aria-label={`Add ${item.name}`}
                          onClick={() => cart.setQty(item.id, qty + 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {cartCount > 0 && cart.restaurantId === restaurantId && (
        <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+4.75rem)] mt-6 sm:hidden">
          <Button
            className="min-h-12 w-full shadow-lg"
            onClick={() => navigate({ to: "/app/food/checkout" })}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Checkout ({cartCount}) · ₹{cart.total().toFixed(0)}
          </Button>
        </div>
      )}
    </div>
  );
}
