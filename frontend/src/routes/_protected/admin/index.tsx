import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { RoleGate } from "@/components/coming-soon";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Bike, Building2, IndianRupee, PackageCheck, Percent, Store, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_protected/admin/")({
  component: AdminDashboard,
});

type Stats = {
  users: number;
  restaurants: number;
  foodOrders: number;
  rides: number;
  packages: number;
  stores: number;
};

type PartnerIncome = {
  id: string;
  name: string;
  is_open: boolean;
  todayOrders: number;
  todayIncome: number;
  monthOrders: number;
  monthIncome: number;
  totalOrders: number;
};

type DeliveryBoy = {
  id: string;
  name: string;
  phone: string | null;
  foodDeliveries: number;
  groceryDeliveries: number;
  todayDeliveries: number;
  monthDeliveries: number;
  totalDeliveries: number;
  trackedKm: number;
  foodIncomeHandled: number;
  groceryIncomeHandled: number;
};

type Analytics = {
  restaurantIncome: PartnerIncome[];
  groceryStoreIncome: PartnerIncome[];
  deliveryBoys: DeliveryBoy[];
  totals: {
    restaurantTodayIncome: number;
    restaurantMonthIncome: number;
    groceryTodayIncome: number;
    groceryMonthIncome: number;
    deliveryBoys: number;
    deliveriesToday: number;
    deliveriesMonth: number;
    trackedKm: number;
  };
};

const emptyStats: Stats = {
  users: 0,
  restaurants: 0,
  foodOrders: 0,
  rides: 0,
  packages: 0,
  stores: 0,
};

const emptyAnalytics: Analytics = {
  restaurantIncome: [],
  groceryStoreIncome: [],
  deliveryBoys: [],
  totals: {
    restaurantTodayIncome: 0,
    restaurantMonthIncome: 0,
    groceryTodayIncome: 0,
    groceryMonthIncome: 0,
    deliveryBoys: 0,
    deliveriesToday: 0,
    deliveriesMonth: 0,
    trackedKm: 0,
  },
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatCurrency(value: number) {
  return currency.format(Number.isFinite(value) ? value : 0);
}

function commission(total: number, rate: number) {
  return (Number(total) || 0) * ((Number(rate) || 0) / 100);
}

function AdminDashboard() {
  const { roles } = useAuth();
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [analytics, setAnalytics] = useState<Analytics>(emptyAnalytics);
  const [loading, setLoading] = useState(true);
  const [restaurantCommissionRate, setRestaurantCommissionRate] = useState(10);
  const [groceryCommissionRate, setGroceryCommissionRate] = useState(8);
  const [deliveryCommissionRate, setDeliveryCommissionRate] = useState(12);
  const [health, setHealth] = useState<{
    pendingRoleRequests: number;
    foodOrdersNeedingAttention: number;
    groceryOrdersNeedingAttention: number;
    readyFoodWithoutRider: number;
  } | null>(null);

  useEffect(() => {
    (async () => {
      const [nextStats, nextAnalytics, commissions, platformHealth] = await Promise.all([
        api.admin.getStats(),
        api.admin.getAnalytics(),
        api.admin.getCommissions().catch(() => null),
        api.admin.getHealth().catch(() => null),
      ]);
      setHealth(platformHealth);
      setStats(nextStats);
      setAnalytics({
        restaurantIncome: (nextAnalytics.restaurantIncome as PartnerIncome[]) ?? [],
        groceryStoreIncome: (nextAnalytics.groceryStoreIncome as PartnerIncome[]) ?? [],
        deliveryBoys: (nextAnalytics.deliveryBoys as DeliveryBoy[]) ?? [],
        totals: nextAnalytics.totals ?? emptyAnalytics.totals,
      });
      if (commissions?.commissions) {
        setRestaurantCommissionRate(commissions.commissions.restaurant);
        setGroceryCommissionRate(commissions.commissions.grocery);
        setDeliveryCommissionRate(commissions.commissions.delivery);
      }
      setLoading(false);
    })();
  }, []);

  const saveCommissions = async () => {
    try {
      await api.admin.saveCommissions({
        restaurant: restaurantCommissionRate,
        grocery: groceryCommissionRate,
        delivery: deliveryCommissionRate,
      });
      toast.success("Commission rates saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save commissions");
    }
  };

  const monthlyPartnerCommission = useMemo(
    () =>
      commission(analytics.totals.restaurantMonthIncome, restaurantCommissionRate) +
      commission(analytics.totals.groceryMonthIncome, groceryCommissionRate),
    [
      analytics.totals.groceryMonthIncome,
      analytics.totals.restaurantMonthIncome,
      groceryCommissionRate,
      restaurantCommissionRate,
    ],
  );

  const monthlyDeliveryCommission = useMemo(
    () =>
      analytics.deliveryBoys.reduce(
        (sum, boy) =>
          sum +
          commission(boy.foodIncomeHandled + boy.groceryIncomeHandled, deliveryCommissionRate),
        0,
      ),
    [analytics.deliveryBoys, deliveryCommissionRate],
  );

  const tiles = [
    { label: "Users", value: stats.users },
    { label: "Restaurants", value: stats.restaurants },
    { label: "Grocery stores", value: stats.stores },
    { label: "Food orders", value: stats.foodOrders },
    { label: "Rides", value: stats.rides },
    { label: "Packages", value: stats.packages },
  ];

  const moneyTiles = [
    {
      label: "Restaurant income today",
      value: formatCurrency(analytics.totals.restaurantTodayIncome),
      icon: Building2,
    },
    {
      label: "Restaurant income month",
      value: formatCurrency(analytics.totals.restaurantMonthIncome),
      icon: IndianRupee,
    },
    {
      label: "Grocery income today",
      value: formatCurrency(analytics.totals.groceryTodayIncome),
      icon: Store,
    },
    {
      label: "Grocery income month",
      value: formatCurrency(analytics.totals.groceryMonthIncome),
      icon: IndianRupee,
    },
    {
      label: "Delivery boys",
      value: String(analytics.totals.deliveryBoys),
      icon: Bike,
    },
    {
      label: "Tracked distance",
      value: `${analytics.totals.trackedKm.toFixed(1)} km`,
      icon: PackageCheck,
    },
  ];

  return (
    <RoleGate allowed={["admin"]} hasAny={roles.includes("admin")}>
      <div className="page-shell mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Administration</p>
            <h1 className="page-title mt-1">Overview</h1>
            <p className="page-subtitle">
              Track platform activity, partner income, delivery performance, and commissions.
            </p>
          </div>
          {loading && <Badge variant="secondary">Loading</Badge>}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-6">
          {tiles.map((tile) => (
            <div key={tile.label} className="metric-card">
              <div className="metric-label">{tile.label}</div>
              <div className="metric-value mt-1">{tile.value}</div>
            </div>
          ))}
        </div>

        {health && (
          <section className="mt-8">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Needs attention</h2>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">
                  Pending role requests
                </div>
                <div className="mt-1 text-2xl font-bold tracking-tight">
                  {health.pendingRoleRequests}
                </div>
              </div>
              <div className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">
                  Food orders need attention
                </div>
                <div className="mt-1 text-2xl font-bold tracking-tight">
                  {health.foodOrdersNeedingAttention}
                </div>
              </div>
              <div className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">
                  Grocery orders need attention
                </div>
                <div className="mt-1 text-2xl font-bold tracking-tight">
                  {health.groceryOrdersNeedingAttention}
                </div>
              </div>
              <div className="rounded-xl border bg-card p-4 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">
                  Ready food, no rider
                </div>
                <div className="mt-1 text-2xl font-bold tracking-tight">
                  {health.readyFoodWithoutRider}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold">Revenue snapshot</h2>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            {moneyTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <div key={tile.label} className="rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Icon className="h-4 w-4 text-primary" />
                    {tile.label}
                  </div>
                  <div className="mt-2 text-2xl font-bold tracking-tight">{tile.value}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-8 rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Percent className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Commission manager</h2>
              <p className="text-xs text-muted-foreground">
                Set platform commission rates used for estimates.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Restaurant commission %</Label>
              <Input
                min={0}
                step={0.5}
                type="number"
                value={restaurantCommissionRate}
                onChange={(event) => setRestaurantCommissionRate(Number(event.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Grocery commission %</Label>
              <Input
                min={0}
                step={0.5}
                type="number"
                value={groceryCommissionRate}
                onChange={(event) => setGroceryCommissionRate(Number(event.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Delivery boy commission %</Label>
              <Input
                min={0}
                step={0.5}
                type="number"
                value={deliveryCommissionRate}
                onChange={(event) => setDeliveryCommissionRate(Number(event.target.value))}
              />
            </div>
          </div>
          <Button className="mt-4" type="button" onClick={saveCommissions}>
            Save commission rates
          </Button>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="text-xs font-medium text-muted-foreground">
                Partner commission this month
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-tight">
                {formatCurrency(monthlyPartnerCommission)}
              </div>
            </div>
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="text-xs font-medium text-muted-foreground">
                Delivery boy commission this month
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-tight">
                {formatCurrency(monthlyDeliveryCommission)}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <PartnerIncomeTable
            title="Restaurant income"
            rows={analytics.restaurantIncome}
            commissionRate={restaurantCommissionRate}
          />
          <PartnerIncomeTable
            title="Grocery store income"
            rows={analytics.groceryStoreIncome}
            commissionRate={groceryCommissionRate}
          />
        </div>

        <section className="mt-8 rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-base font-semibold">Delivery boy tracking</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Distance uses the saved live rider location and delivery destination when both are
                available.
              </p>
            </div>
            <Badge variant="outline" className="w-fit">
              {analytics.totals.deliveriesMonth} this month
            </Badge>
          </div>
          <div className="mt-4 hidden md:block">
            <div className="overflow-x-auto rounded-lg border">
              <Table className="min-w-[700px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Delivery boy</TableHead>
                    <TableHead className="text-right">Food</TableHead>
                    <TableHead className="text-right">Grocery</TableHead>
                    <TableHead className="text-right">Today</TableHead>
                    <TableHead className="text-right">Month</TableHead>
                    <TableHead className="text-right">Km</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analytics.deliveryBoys.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                        No delivery boys found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    analytics.deliveryBoys.map((boy) => (
                      <TableRow key={boy.id}>
                        <TableCell>
                          <div className="font-medium">{boy.name}</div>
                          <div className="text-xs text-muted-foreground">{boy.phone ?? boy.id}</div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {boy.foodDeliveries}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {boy.groceryDeliveries}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {boy.todayDeliveries}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {boy.monthDeliveries}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {boy.trackedKm.toFixed(1)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatCurrency(
                            commission(
                              boy.foodIncomeHandled + boy.groceryIncomeHandled,
                              deliveryCommissionRate,
                            ),
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          <div className="mt-4 space-y-3 md:hidden">
            {analytics.deliveryBoys.length === 0 ? (
              <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No delivery boys found.
              </div>
            ) : (
              analytics.deliveryBoys.map((boy) => (
                <div key={boy.id} className="rounded-lg border bg-card p-4">
                  <div className="font-medium">{boy.name}</div>
                  <div className="text-xs text-muted-foreground">{boy.phone ?? boy.id}</div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div className="text-muted-foreground">
                      Food:{" "}
                      <span className="text-foreground tabular-nums">{boy.foodDeliveries}</span>
                    </div>
                    <div className="text-muted-foreground">
                      Grocery:{" "}
                      <span className="text-foreground tabular-nums">{boy.groceryDeliveries}</span>
                    </div>
                    <div className="text-muted-foreground">
                      Today:{" "}
                      <span className="text-foreground tabular-nums">{boy.todayDeliveries}</span>
                    </div>
                    <div className="text-muted-foreground">
                      Month:{" "}
                      <span className="text-foreground tabular-nums">{boy.monthDeliveries}</span>
                    </div>
                    <div className="text-muted-foreground">
                      Km:{" "}
                      <span className="text-foreground tabular-nums">
                        {boy.trackedKm.toFixed(1)}
                      </span>
                    </div>
                    <div className="text-muted-foreground">
                      Commission:{" "}
                      <span className="font-medium text-foreground tabular-nums">
                        {formatCurrency(
                          commission(
                            boy.foodIncomeHandled + boy.groceryIncomeHandled,
                            deliveryCommissionRate,
                          ),
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </RoleGate>
  );
}

function PartnerIncomeTable({
  title,
  rows,
  commissionRate,
}: {
  title: string;
  rows: PartnerIncome[];
  commissionRate: number;
}) {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        <Badge variant="outline">{rows.length} listings</Badge>
      </div>
      <div className="mt-4 hidden md:block">
        <div className="overflow-x-auto rounded-lg border">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="text-right">Today</TableHead>
                <TableHead className="text-right">Month</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Commission</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                    No listings found.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="font-medium">{row.name}</div>
                      <Badge variant={row.is_open ? "secondary" : "outline"} className="mt-1.5">
                        <span
                          className={`mr-1.5 h-1.5 w-1.5 rounded-full ${row.is_open ? "bg-emerald-500" : "bg-muted-foreground"}`}
                        />
                        {row.is_open ? "Open" : "Closed"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="tabular-nums">{formatCurrency(row.todayIncome)}</div>
                      <div className="text-xs text-muted-foreground">{row.todayOrders} orders</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="tabular-nums">{formatCurrency(row.monthIncome)}</div>
                      <div className="text-xs text-muted-foreground">{row.monthOrders} orders</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{row.totalOrders}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatCurrency(commission(row.monthIncome, commissionRate))}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <div className="mt-4 space-y-3 md:hidden">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            No listings found.
          </div>
        ) : (
          rows.map((row) => (
            <div key={row.id} className="rounded-lg border bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium">{row.name}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {row.totalOrders} total orders
                  </div>
                </div>
                <Badge variant={row.is_open ? "secondary" : "outline"}>
                  <span
                    className={`mr-1.5 h-1.5 w-1.5 rounded-full ${row.is_open ? "bg-emerald-500" : "bg-muted-foreground"}`}
                  />
                  {row.is_open ? "Open" : "Closed"}
                </Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="text-muted-foreground">
                  Today{" "}
                  <span className="block font-medium text-foreground tabular-nums">
                    {formatCurrency(row.todayIncome)}
                  </span>
                </div>
                <div className="text-muted-foreground">
                  Month{" "}
                  <span className="block font-medium text-foreground tabular-nums">
                    {formatCurrency(row.monthIncome)}
                  </span>
                </div>
                <div className="col-span-2 text-muted-foreground">
                  Commission{" "}
                  <span className="font-medium text-foreground tabular-nums">
                    {formatCurrency(commission(row.monthIncome, commissionRate))}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
