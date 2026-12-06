import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { useAuth } from "@/lib/auth-context";
import { RoleGate } from "@/components/coming-soon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RouteMap } from "@/components/lazy-route-map";
import { useRiderBroadcast } from "@/lib/use-rider-broadcast";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { ChatPanel } from "@/components/chat-panel";
import { MapPin, Navigation, Phone, XCircle } from "lucide-react";

const searchSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(["ride", "package"]).optional(),
});

export const Route = createFileRoute("/_protected/rider/active")({
  validateSearch: searchSchema,
  component: ActiveRide,
});

type Job = {
  id: string;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  drop_address: string;
  drop_lat: number;
  drop_lng: number;
  fare_estimate: number | null;
  status: string;
  rider_id: string | null;
  customer_id: string;
  profiles?: { full_name: string; phone: string };
};

const NEXT_STATUS: Record<
  string,
  { label: string; next: "accepted" | "started" | "completed" } | null
> = {
  accepted: { label: "Start trip (picked up)", next: "started" },
  started: { label: "Mark as completed", next: "completed" },
  completed: null,
  cancelled: null,
};

function ActiveRide() {
  const { user, roles } = useAuth();
  const { id, kind } = Route.useSearch();
  const [mounted, setMounted] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [table, setTable] = useState<"rides" | "package_deliveries">("rides");
  const [loading, setLoading] = useState(true);

  // Continuously broadcast rider's live location while there is an active job
  const broadcastActive = !!job && job.status !== "completed" && job.status !== "cancelled";
  useRiderBroadcast(
    broadcastActive ? table : null,
    broadcastActive ? job!.id : null,
    broadcastActive,
  );

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = async () => {
      const { job: row, table: nextTable } = await api.rider.getActive({
        id,
        kind: kind as "ride" | "package" | undefined,
      });
      if (!alive) return;
      setJob((row as Job | null) ?? null);
      setTable(nextTable);
      setLoading(false);
    };
    load();
    const timer = window.setInterval(load, 4000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [user, id, kind]);

  const advance = async () => {
    if (!job) return;
    const next = NEXT_STATUS[job.status];
    if (!next) return;
    try {
      await api.rider.advance(table, job.id, next.next);
      toast.success(`Status: ${next.next}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update trip");
    }
  };

  const cancel = async () => {
    if (!job) return;
    if (!confirm("Cancel this job?")) return;
    try {
      await api.rider.cancel(table, job.id);
      toast.message("Cancelled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to cancel trip");
    }
  };

  return (
    <RoleGate
      allowed={["rider", "admin", "all_in_one_partner"]}
      hasAny={
        roles.includes("rider") || roles.includes("admin") || roles.includes("all_in_one_partner")
      }
    >
      <div className="page-shell mx-auto max-w-5xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Rider</p>
            <h1 className="page-title mt-1">
              Active {table === "package_deliveries" ? "package" : "trip"}
            </h1>
            <p className="page-subtitle">
              Track the route, update status, and stay in touch with the customer.
            </p>
          </div>
          {job && (
            <Badge variant="secondary" className="w-fit capitalize">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
              {job.status}
            </Badge>
          )}
        </div>

        {loading ? (
          <div className="mt-6 rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground shadow-sm">
            Loading active job...
          </div>
        ) : !job ? (
          <div className="mt-6 rounded-xl border border-dashed bg-card p-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
              <Navigation className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="mt-4 font-semibold">No active job</p>
            <p className="mt-1 text-sm text-muted-foreground">
              When you accept a ride or package, it will appear here.
            </p>
            <Button asChild className="mt-5">
              <Link to="/rider">Find jobs</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                {mounted && (
                  <RouteMap
                    pickup={{ lat: job.pickup_lat, lng: job.pickup_lng }}
                    drop={{ lat: job.drop_lat, lng: job.drop_lng }}
                    height={420}
                  />
                )}
              </div>

              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                      Job details
                    </p>
                    <p className="mt-1 text-lg font-semibold">
                      {job.profiles?.full_name || "Customer"}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-muted-foreground">Estimated fare</p>
                    <p className="text-2xl font-bold tracking-tight tabular-nums">
                      {job.fare_estimate ? `₹${Number(job.fare_estimate).toFixed(0)}` : "—"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                      <span className="h-2 w-2 rounded-full bg-current" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">Pickup</p>
                      <p className="text-sm font-medium">{job.pickup_address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-600">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">Drop-off</p>
                      <p className="text-sm font-medium">{job.drop_address}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
                  {NEXT_STATUS[job.status] && (
                    <Button onClick={advance} className="min-h-11">
                      {NEXT_STATUS[job.status]!.label}
                    </Button>
                  )}
                  {job.profiles?.phone && (
                    <Button variant="outline" className="min-h-11" asChild>
                      <a href={`tel:${job.profiles.phone}`}>
                        <Phone className="mr-2 h-4 w-4" /> Call customer
                      </a>
                    </Button>
                  )}
                  {job.status !== "completed" && job.status !== "cancelled" && (
                    <Button
                      variant="ghost"
                      className="min-h-11 text-muted-foreground"
                      onClick={cancel}
                    >
                      <XCircle className="mr-2 h-4 w-4" /> Cancel job
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border bg-card p-4 shadow-sm">
                <p className="mb-3 text-sm font-semibold">Customer chat</p>
                <ChatPanel
                  kind={table === "package_deliveries" ? "package" : "ride"}
                  serviceId={job.id}
                  title="Chat with customer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleGate>
  );
}
