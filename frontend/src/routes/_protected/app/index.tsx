import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import { useLocation } from "@/lib/location-context";
import { useEffect, useState, useMemo } from "react";
import { api } from "@/lib/api";
import {
  ArrowRight,
  Bike,
  MapPin,
  Package,
  ShoppingBasket,
  Sparkles,
  UtensilsCrossed,
  Search as SearchIcon,
  Navigation,
  Loader2,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOrderSummary } from "@/hooks/use-order-summary";
import { OnboardingDialog } from "@/components/onboarding-dialog";
import { ManualLocationDialog } from "@/components/manual-location-dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/_protected/app/")({
  component: AppHome,
});

const services = [
  {
    to: "/app/food",
    title: "Food Delivery",
    desc: "Gourmet meals from top-rated local kitchens.",
    icon: UtensilsCrossed,
    tint: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    meta: "Quick bites",
  },
  {
    to: "/app/grocery",
    title: "Groceries",
    desc: "Daily essentials at your doorstep.",
    icon: ShoppingBasket,
    tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    meta: "Fresh daily",
  },
  {
    to: "/app/ride",
    title: "Quick Ride",
    desc: "Bikes & cars in minutes.",
    icon: Bike,
    tint: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    meta: "Safe travel",
  },
  {
    to: "/app/package",
    title: "Courier",
    desc: "Send anything, anywhere.",
    icon: Package,
    tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    meta: "Fast link",
  },
] as const;

interface CatalogItem {
  id: string;
  name: string;
  price: number | string;
  image_url?: string | null;
  restaurant_id?: string;
  store_id?: string;
  restaurants?: { name: string } | null;
  grocery_stores?: { name: string } | null;
  category?: string;
}

function ItemCarousel({
  title,
  subtitle,
  to,
  items,
  loading,
}: {
  title: string;
  subtitle: string;
  to: "/app/food" | "/app/grocery";
  items: CatalogItem[];
  loading: boolean;
}) {
  return (
    <section className="mt-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Trending now
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Button asChild variant="ghost" size="sm" className="group shrink-0">
          <Link to={to}>
            Explore all
            <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>

      <Carousel opts={{ align: "start", dragFree: true }} className="px-0.5">
        <CarouselContent className="-ml-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <CarouselItem key={index} className="basis-[70%] pl-4 sm:basis-1/2 lg:basis-1/4">
                <div className="overflow-hidden rounded-xl border bg-card p-3">
                  <div className="aspect-[4/3] animate-pulse rounded-lg bg-muted" />
                  <div className="mt-4 space-y-3">
                    <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
                    <div className="h-4 w-1/2 animate-pulse rounded-md bg-muted" />
                    <div className="mt-4 flex items-center justify-between">
                      <div className="h-6 w-1/4 animate-pulse rounded-md bg-muted" />
                      <div className="h-8 w-1/4 animate-pulse rounded-full bg-muted" />
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))
          ) : items.length === 0 ? (
            <div className="mx-4 w-full rounded-xl border border-dashed bg-card/50 py-14 text-center text-sm text-muted-foreground">
              <Sparkles className="mx-auto mb-3 h-7 w-7 opacity-30" />
              No items available in your current area.
            </div>
          ) : (
            items.map((item, index) => {
              const placeName =
                item.restaurants?.name || item.grocery_stores?.name || "Rweezy Partner";
              const imageUrl =
                item.image_url ||
                (to === "/app/food"
                  ? "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80"
                  : "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80");

              return (
                <CarouselItem key={item.id} className="basis-[70%] pl-4 sm:basis-1/2 lg:basis-1/4">
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <Link
                      to={to === "/app/food" ? "/app/food/$restaurantId" : "/app/grocery/$storeId"}
                      params={
                        to === "/app/food"
                          ? { restaurantId: item.restaurant_id || "" }
                          : { storeId: item.store_id || "" }
                      }
                      className="group block overflow-hidden rounded-xl border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                        <img
                          src={imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {item.category && (
                          <Badge className="absolute left-2.5 top-2.5 border-white/20 bg-black/45 text-white backdrop-blur-sm">
                            {item.category}
                          </Badge>
                        )}
                      </div>
                      <div className="p-3.5">
                        <h3 className="line-clamp-1 text-sm font-bold leading-tight transition-colors group-hover:text-primary">
                          {item.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" /> {placeName}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-base font-bold tracking-tight">₹{item.price}</span>
                          <span className="inline-flex h-7 items-center rounded-md bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                            View
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                </CarouselItem>
              );
            })
          )}
        </CarouselContent>
        {!loading && items.length > 0 && (
          <div className="hidden sm:block">
            <CarouselPrevious className="left-2 border-border bg-card" />
            <CarouselNext className="right-2 border-border bg-card" />
          </div>
        )}
      </Carousel>
    </section>
  );
}

function AppHome() {
  const { user, roles } = useAuth();
  const {
    location,
    address,
    detectLocation,
    loading: detecting,
    needsManualEntry,
    setNeedsManualEntry,
  } = useLocation();
  const { latestActiveOrder } = useOrderSummary();
  const [foodItems, setFoodItems] = useState<CatalogItem[]>([]);
  const [groceryItems, setGroceryItems] = useState<CatalogItem[]>([]);
  const [loadingFood, setLoadingFood] = useState(true);
  const [loadingGrocery, setLoadingGrocery] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = (loc?: { lat: number; lng: number }) => {
    setLoadingFood(true);
    setLoadingGrocery(true);

    api.catalog
      .getPopularFoodItems(loc ? { ...loc, townName: address } : undefined)
      .then(({ items }) => setFoodItems((items as CatalogItem[] | undefined) || []))
      .catch((err) => console.error("Error fetching food:", err))
      .finally(() => setLoadingFood(false));

    api.catalog
      .getPopularGroceryItems(loc)
      .then(({ items }) => setGroceryItems((items as CatalogItem[] | undefined) || []))
      .catch((err) => console.error("Error fetching grocery:", err))
      .finally(() => setLoadingGrocery(false));
  };

  useEffect(() => {
    if (!location && !detecting) {
      detectLocation().catch(() => {
        // Error handled in detectLocation (sets needsManualEntry)
      });
    }
  }, []);

  useEffect(() => {
    fetchData(location || undefined);
  }, [location, address]);

  const handleDetectLocation = async () => {
    try {
      await detectLocation();
      toast.success("Location updated successfully!");
    } catch (err) {
      toast.error("Failed to detect location. Please enable GPS.");
    }
  };

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const displayName = user?.email?.split("@")[0] || "there";

  return (
    <div className="min-h-screen bg-transparent">
      <div className="page-shell mx-auto max-w-7xl">
        {user?.id && <OnboardingDialog userId={user.id} email={user.email} />}
        <ManualLocationDialog open={needsManualEntry} onOpenChange={setNeedsManualEntry} />

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-w-0"
          >
            <p className="eyebrow">Super app</p>
            <h1 className="mt-1.5 truncate text-2xl font-extrabold tracking-tight md:text-3xl">
              {greeting}, {displayName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <button
                onClick={() => setNeedsManualEntry(true)}
                disabled={detecting}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary/30 hover:text-foreground"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0 text-primary" />
                {detecting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <span className="max-w-[240px] truncate">{address || "Set your location"}</span>
                )}
                <ChevronRight className="h-3 w-3 shrink-0 opacity-50" />
              </button>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={detecting}
                className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
              >
                Detect
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-1.5"
          >
            {roles.map((r) => (
              <Badge key={r} variant="secondary" className="capitalize">
                {r.replace(/_/g, " ")}
              </Badge>
            ))}
          </motion.div>
        </div>

        <div className="relative mt-6">
          <label htmlFor="app-home-search" className="sr-only">
            Search restaurants, dishes, groceries and more
          </label>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="app-home-search"
            type="search"
            placeholder="Search restaurants, dishes, groceries and more..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12 rounded-xl border-border bg-card pl-10 pr-14 text-base shadow-sm transition-shadow focus-visible:shadow-md"
          />
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-1.5 top-1/2 h-9 w-9 -translate-y-1/2 rounded-lg text-muted-foreground"
            aria-label="Search"
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <AnimatePresence>
          {latestActiveOrder && (
            <motion.section
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 20 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <Link
                to="/app/track"
                search={{ id: latestActiveOrder.id, kind: latestActiveOrder.kind }}
                className="group block rounded-xl border border-primary/25 bg-primary/[0.04] p-4 transition-colors hover:bg-primary/[0.07]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
                          Active order
                        </span>
                        <span className="h-1 w-1 rounded-full bg-primary/40" />
                        <span className="text-[10px] font-medium capitalize text-muted-foreground">
                          {latestActiveOrder.kind}
                        </span>
                      </div>
                      <h2 className="mt-0.5 truncate text-base font-bold tracking-tight">
                        {latestActiveOrder.label}
                      </h2>
                      <p className="truncate text-xs text-muted-foreground">
                        Status:{" "}
                        <span className="font-medium capitalize">{latestActiveOrder.status}</span>
                      </p>
                    </div>
                  </div>
                  <Button className="shrink-0">
                    Track order
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </div>
              </Link>
            </motion.section>
          )}
        </AnimatePresence>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="eyebrow">Super services</p>
              <h2 className="mt-1 text-xl font-bold tracking-tight md:text-2xl">
                What do you need today?
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {services.map((service, index) => (
              <motion.div
                key={service.to}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={service.to}
                  className="feature-tile group h-full min-h-[150px] justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${service.tint}`}
                    >
                      <service.icon className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  <div className="mt-4">
                    <h3 className="text-sm font-bold tracking-tight md:text-base">
                      {service.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {service.desc}
                    </p>
                    <span className="mt-2 inline-block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
                      {service.meta}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        <ItemCarousel
          title="Top rated cuisines"
          subtitle="Discover the best meals around you, delivered fresh."
          to="/app/food"
          items={foodItems}
          loading={loadingFood}
        />
        <ItemCarousel
          title="Essentials & more"
          subtitle="Daily groceries and household needs, instantly."
          to="/app/grocery"
          items={groceryItems}
          loading={loadingGrocery}
        />
      </div>
    </div>
  );
}
