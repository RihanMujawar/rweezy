import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useFoodCart } from "@/lib/food-cart";
import { useGroceryCart } from "@/lib/grocery-cart";
import {
  Phone,
  ShoppingCart,
  LogOut,
  ChevronRight,
  BriefcaseBusiness,
  CheckCircle,
  Clock,
  MapPin,
} from "lucide-react";

export const Route = createFileRoute("/_protected/app/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { user, roles } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<
    { id: string; label: string; address: string; lat?: number | null; lng?: number | null }[]
  >([]);
  const [newAddress, setNewAddress] = useState({ label: "Home", address: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [roleRequests, setRoleRequests] = useState<any[]>([]);
  const [requesting, setRequesting] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [reqRole, setReqRole] = useState("all_in_one_partner");
  const [reqBusinessName, setReqBusinessName] = useState("");
  const [reqMessage, setReqMessage] = useState("");

  const loadRequests = async () => {
    try {
      const data = await api.roleRequests.getMine();
      setRoleRequests(data.requests || []);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    if (!user) return;
    Promise.all([api.profile.get(), api.profile.getAddresses(), api.roleRequests.getMine()]).then(
      ([{ profile }, addressData, requestsData]) => {
        setFullName(profile?.full_name ?? "");
        setPhone(profile?.phone ?? "");
        setAddresses((addressData.addresses as typeof addresses) ?? []);
        setRoleRequests((requestsData.requests as any[]) ?? []);
        setLoading(false);
      },
    );
  }, [user]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await api.profile.update({ full_name: fullName, phone });
      toast.success("Profile saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const addAddress = async () => {
    if (!newAddress.address.trim()) return toast.error("Address required");
    try {
      const { address } = await api.profile.addAddress({
        label: newAddress.label || "Saved address",
        address: newAddress.address,
      });
      setAddresses((current) => [address as (typeof addresses)[number], ...current]);
      setNewAddress({ label: "Home", address: "" });
      toast.success("Address saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save address");
    }
  };

  const deleteAddress = async (id: string) => {
    try {
      await api.profile.deleteAddress(id);
      setAddresses((current) => current.filter((item) => item.id !== id));
      toast.success("Address removed");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove address");
    }
  };

  const foodCart = useFoodCart();
  const groceryCart = useGroceryCart();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const totalCartItems = foodCart.items.length + groceryCart.items.length;

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out successfully");
    navigate({ to: "/login" });
  };

  if (loading) {
    return (
      <div className="page-shell mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-9 w-40 rounded-lg" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  const displayName = fullName || user?.email?.split("@")[0] || "Your profile";
  const initials = (fullName || user?.email || "R").trim().charAt(0).toUpperCase();

  return (
    <div className="page-shell mx-auto max-w-4xl">
      {/* Identity header */}
      <div className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-bold text-primary">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="eyebrow">Account</p>
              <h1 className="mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl">
                {displayName}
              </h1>
              <p className="truncate text-sm text-muted-foreground">{user?.email ?? "Signed in"}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {roles.map((r) => (
              <Badge key={r} variant="secondary" className="capitalize">
                {r.replace(/_/g, " ")}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="mt-8">
        <p className="eyebrow">Shortcuts</p>
        <h2 className="mt-1 text-lg font-bold tracking-tight">Quick actions</h2>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {/* My Orders with Phone */}
        <Link
          to="/app/orders"
          className="group flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/25 hover:bg-accent/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Phone className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold">My Orders</div>
              {phone && (
                <div className="truncate text-sm text-muted-foreground">Phone: {phone}</div>
              )}
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>

        {/* Cart Button */}
        <Link
          to={
            foodCart.items.length > 0
              ? "/app/food/checkout"
              : groceryCart.items.length > 0
                ? "/app/grocery/checkout"
                : "/app/food"
          }
          className="group flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/25 hover:bg-accent/40"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <ShoppingCart className="h-5 w-5 text-primary" />
              {totalCartItems > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
                  {totalCartItems}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="font-semibold">Cart</div>
              <div className="truncate text-sm text-muted-foreground">
                {totalCartItems === 0
                  ? "No items in cart"
                  : `${totalCartItems} item${totalCartItems > 1 ? "s" : ""} in cart`}
              </div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>

        {/* Become a Partner Section */}
        {roles.some((r) =>
          [
            "rider",
            "delivery_boy",
            "all_in_one_partner",
            "hotel_manager",
            "grocery_manager",
          ].includes(r),
        ) ? (
          <div className="sm:col-span-2 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <CheckCircle className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Approved Partner
                </div>
                <div className="text-sm text-muted-foreground">
                  Roles:{" "}
                  {roles
                    .filter((r) =>
                      [
                        "rider",
                        "delivery_boy",
                        "all_in_one_partner",
                        "hotel_manager",
                        "grocery_manager",
                      ].includes(r),
                    )
                    .map((r) => r.replace(/_/g, " "))
                    .join(", ")}
                </div>
              </div>
            </div>
          </div>
        ) : roleRequests.filter((r) => r.status === "pending").length > 0 ? (
          <div className="sm:col-span-2 flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
              <div>
                <div className="font-semibold text-amber-600 dark:text-amber-400">
                  Partner Application Pending
                </div>
                <div className="text-sm text-muted-foreground">
                  Applying for:{" "}
                  {roleRequests
                    .filter((r) => r.status === "pending")
                    .map((r) => r.requested_role.replace(/_/g, " "))
                    .join(", ")}
                </div>
              </div>
            </div>
            {roleRequests.filter((r) => r.status === "pending")[0].business_name && (
              <p className="text-xs text-muted-foreground">
                Details: {roleRequests.filter((r) => r.status === "pending")[0].business_name}
              </p>
            )}
          </div>
        ) : (
          <div className="sm:col-span-2 rounded-xl border bg-card p-4 shadow-sm">
            {!showApplyForm ? (
              <button
                type="button"
                onClick={() => setShowApplyForm(true)}
                className="group flex w-full items-center justify-between transition-colors focus-visible:outline-none"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <BriefcaseBusiness className="h-5 w-5 text-primary" />
                  </div>
                  <div className="text-left">
                    <div className="font-semibold">Become a Partner</div>
                    <div className="text-sm text-muted-foreground">
                      Earn with us! Apply for Ride, Delivery or All-in-One role
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="font-semibold">Partner Application</h3>
                  <Button variant="ghost" size="sm" onClick={() => setShowApplyForm(false)}>
                    Cancel
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reqRole">Choose Partner Role</Label>
                  <select
                    id="reqRole"
                    value={reqRole}
                    onChange={(e) => setReqRole(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3.5 py-2 text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="all_in_one_partner">
                      All-in-One Partner (Food, Grocery, Rides, Packages)
                    </option>
                    <option value="rider">Rider (Rides & Packages)</option>
                    <option value="delivery_boy">Delivery Partner (Food & Grocery)</option>
                    <option value="hotel_manager">Restaurant Manager</option>
                    <option value="grocery_manager">Grocery Manager</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reqBusinessName">Business / Vehicle Details</Label>
                  <Input
                    id="reqBusinessName"
                    value={reqBusinessName}
                    onChange={(e) => setReqBusinessName(e.target.value)}
                    placeholder="e.g. Honda Activa UP16XX1234, or Store name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reqMessage">Message for Admins</Label>
                  <Input
                    id="reqMessage"
                    value={reqMessage}
                    onChange={(e) => setReqMessage(e.target.value)}
                    placeholder="Brief intro or experience details"
                  />
                </div>

                <Button
                  className="w-full"
                  disabled={requesting}
                  onClick={async () => {
                    if (!reqBusinessName.trim()) {
                      return toast.error("Please enter business or vehicle details");
                    }
                    setRequesting(true);
                    try {
                      await api.roleRequests.create({
                        requested_role: reqRole,
                        business_name: reqBusinessName,
                        message: reqMessage,
                      });
                      toast.success("Partner application submitted successfully!");
                      setShowApplyForm(false);
                      setReqBusinessName("");
                      setReqMessage("");
                      loadRequests();
                    } catch (error) {
                      toast.error(
                        error instanceof Error ? error.message : "Failed to submit request",
                      );
                    } finally {
                      setRequesting(false);
                    }
                  }}
                >
                  {requesting ? "Submitting Application..." : "Submit Application"}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Account details */}
      <div className="mt-6 space-y-5 rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div>
          <p className="eyebrow">Settings</p>
          <h2 className="mt-1 text-lg font-bold tracking-tight">Account details</h2>
          <p className="text-sm text-muted-foreground">Keep your contact information up to date.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Email</Label>
            <Input value={user?.email ?? ""} disabled className="bg-muted/50" />
          </div>
          <div className="space-y-2">
            <Label>Full name</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end border-t pt-4">
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Saved addresses */}
      <div className="mt-6 space-y-5 rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <MapPin className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Saved addresses</h2>
            <p className="text-sm text-muted-foreground">
              Checkout can use these addresses so repeat orders are faster.
            </p>
          </div>
        </div>
        {addresses.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-muted/40 p-4 text-sm text-muted-foreground">
            No saved addresses yet.
          </div>
        ) : (
          <div className="space-y-2">
            {addresses.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-lg border bg-background p-3.5 text-sm"
              >
                <div className="min-w-0">
                  <div className="font-medium">{item.label}</div>
                  <div className="text-muted-foreground">{item.address}</div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-11 shrink-0 text-destructive hover:text-destructive"
                  onClick={() => deleteAddress(item.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-[160px_1fr_auto]">
          <Input
            value={newAddress.label}
            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
            placeholder="Label"
          />
          <Input
            value={newAddress.address}
            onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
            placeholder="Address"
          />
          <Button className="min-h-11" onClick={addAddress}>
            Add
          </Button>
        </div>
      </div>

      {/* Logout Button - at the bottom */}
      <div className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 p-1.5">
        <button
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
              <LogOut className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <div className="font-semibold text-destructive">Logout</div>
              <div className="text-sm text-muted-foreground">Sign out of your account</div>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
