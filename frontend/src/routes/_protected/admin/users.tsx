import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { useAuth, type AppRole } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { RoleGate } from "@/components/coming-soon";
import { api } from "@/lib/api";
import { Search, UserRound } from "lucide-react";

export const Route = createFileRoute("/_protected/admin/users")({
  component: AdminUsers,
});

type Profile = { id: string; full_name: string | null; phone: string | null };
type RoleRow = { user_id: string; role: AppRole };
type RoleRequest = {
  id: string;
  user_id: string;
  requested_role: AppRole;
  business_name: string | null;
  business_address: string | null;
  business_lat: number | null;
  business_lng: number | null;
  town_name: string | null;
  pincode: string | null;
  message: string | null;
  created_at: string;
};

const ASSIGNABLE: AppRole[] = [
  "admin",
  "hotel_manager",
  "grocery_manager",
  "delivery_boy",
  "rider",
  "all_in_one_partner",
];

const ACTIVE_ROLE_BUTTON_CLASS: Record<AppRole, string> = {
  admin: "bg-red-600 text-white hover:bg-red-700",
  hotel_manager: "bg-blue-600 text-white hover:bg-blue-700",
  grocery_manager: "bg-emerald-600 text-white hover:bg-emerald-700",
  delivery_boy: "bg-amber-500 text-white hover:bg-amber-600",
  rider: "bg-violet-600 text-white hover:bg-violet-700",
  all_in_one_partner: "bg-cyan-600 text-white hover:bg-cyan-700",
  customer: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
};

function AdminUsers() {
  const { roles } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [allRoles, setAllRoles] = useState<RoleRow[]>([]);
  const [roleRequests, setRoleRequests] = useState<RoleRequest[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (nextPage: number, nextSearch: string, initial = false) => {
    if (initial) setLoadingInitial(true);
    else setRefreshing(true);
    try {
      const response = await api.admin.getUsers({
        page: nextPage,
        limit,
        search: nextSearch || undefined,
      });
      setProfiles((response.profiles as Profile[]) ?? []);
      setAllRoles((response.roles as RoleRow[]) ?? []);
      setRoleRequests((response.roleRequests as RoleRequest[]) ?? []);
      setTotal(response.total ?? 0);
    } finally {
      if (initial) setLoadingInitial(false);
      else setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    load(page, debouncedSearch, loadingInitial);
  }, [debouncedSearch, load, page]);

  const userRoles = (uid: string) => allRoles.filter((r) => r.user_id === uid).map((r) => r.role);

  const toggleRole = async (uid: string, role: AppRole) => {
    const has = userRoles(uid).includes(role);
    try {
      await api.admin.toggleRole(uid, role, has);
      toast.success("Updated");
      load(page, debouncedSearch);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update role");
    }
  };

  const reviewRequest = async (id: string, decision: "approved" | "rejected") => {
    try {
      await api.admin.reviewRoleRequest(id, decision);
      toast.success(decision === "approved" ? "Role approved" : "Request rejected");
      load(page, debouncedSearch);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to review request");
    }
  };
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <RoleGate allowed={["admin"]} hasAny={roles.includes("admin")}>
      <div className="page-shell mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Administration</p>
            <h1 className="page-title mt-1">Users &amp; roles</h1>
            <p className="page-subtitle">
              Review role requests and manage access across the platform.
            </p>
          </div>
          {refreshing && !loadingInitial && <Badge variant="secondary">Refreshing…</Badge>}
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="min-h-11 pl-10"
              placeholder="Search by name or ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Showing <span className="font-medium text-foreground">{profiles.length}</span> of{" "}
            {total} users
          </p>
        </div>

        {loadingInitial ? (
          <div className="mt-8 rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
            Loading users...
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {roleRequests.length > 0 && (
              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">Pending role requests</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Review partner applications before granting access.
                    </p>
                  </div>
                  <Badge variant="secondary">{roleRequests.length} pending</Badge>
                </div>
                <div className="mt-4 space-y-3">
                  {roleRequests.map((request) => {
                    const profile = profiles.find((item) => item.id === request.user_id);
                    return (
                      <div key={request.id} className="rounded-lg border bg-muted/20 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">
                                {profile?.full_name || request.user_id}
                              </span>
                              <Badge variant={request.requested_role}>
                                {request.requested_role.replace(/_/g, " ")}
                              </Badge>
                            </div>
                            {request.business_name && (
                              <div className="mt-1 text-sm text-foreground">
                                {request.business_name}
                              </div>
                            )}
                            {request.business_address && (
                              <div className="mt-0.5 text-xs text-muted-foreground">
                                {request.business_address}
                              </div>
                            )}
                            {(request.town_name || request.pincode) && (
                              <div className="mt-0.5 text-xs text-muted-foreground">
                                {[request.town_name, request.pincode].filter(Boolean).join(" · ")}
                              </div>
                            )}
                            {request.business_lat != null && request.business_lng != null && (
                              <a
                                className="mt-1 inline-block text-xs font-medium text-primary hover:underline"
                                href={`https://www.google.com/maps?q=${request.business_lat},${request.business_lng}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Verify pinned location
                              </a>
                            )}
                            {request.message && (
                              <div className="mt-2 rounded-md bg-background px-3 py-2 text-xs text-muted-foreground">
                                {request.message}
                              </div>
                            )}
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <Button size="sm" onClick={() => reviewRequest(request.id, "approved")}>
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reviewRequest(request.id, "rejected")}
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {profiles.length === 0 ? (
                <div className="rounded-xl border border-dashed bg-card p-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted">
                    <UserRound className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="mt-3 text-sm font-medium">No users found</p>
                  <p className="mt-1 text-xs text-muted-foreground">Try a different search term.</p>
                </div>
              ) : (
                profiles.map((p) => (
                  <div key={p.id} className="rounded-xl border bg-card p-4 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <UserRound className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="truncate font-semibold">{p.full_name || "(no name)"}</h3>
                            <p className="truncate text-xs text-muted-foreground">{p.id}</p>
                          </div>
                        </div>
                        {p.phone && (
                          <p className="mt-2 text-xs text-muted-foreground">Phone: {p.phone}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {userRoles(p.id).length === 0 ? (
                          <span className="text-xs text-muted-foreground">No roles assigned</span>
                        ) : (
                          userRoles(p.id).map((r) => (
                            <Badge key={r} variant={r}>
                              {r.replace(/_/g, " ")}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>
                    <div className="mt-4 border-t pt-4">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                        Manage roles
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {ASSIGNABLE.map((role) => {
                          const active = userRoles(p.id).includes(role);
                          return (
                            <Button
                              key={role}
                              size="sm"
                              variant={active ? "default" : "outline"}
                              className={active ? ACTIVE_ROLE_BUTTON_CLASS[role] : undefined}
                              onClick={() => toggleRole(p.id, role)}
                            >
                              {active ? "✓ " : "+ "}
                              {role.replace(/_/g, " ")}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl border bg-card p-3 shadow-sm">
              <div className="text-sm text-muted-foreground">
                Page <span className="font-medium text-foreground">{page}</span> of {totalPages}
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
                  disabled={page >= totalPages || refreshing}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </RoleGate>
  );
}
