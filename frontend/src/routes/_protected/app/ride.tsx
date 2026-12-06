import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PickerMap, type LatLng } from "@/components/lazy-route-map";
import { distanceKm } from "@/lib/geo";
import { OrderReceipt, type ReceiptData } from "@/components/order-receipt";
import { SavedAddressPicker } from "@/components/saved-address-picker";
import { PriceBreakdown } from "@/components/price-breakdown";
import { toast } from "sonner";
import { Car, Bike, Zap, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

export const Route = createFileRoute("/_protected/app/ride")({
  component: BookRide,
});

type Vehicle = "bike" | "auto" | "car";
const VEHICLES: {
  id: Vehicle;
  label: string;
  icon: typeof Car;
  rate: number;
  base: number;
  eta: string;
}[] = [
  { id: "bike", label: "Bike", icon: Bike, rate: 8, base: 25, eta: "2 min" },
  { id: "auto", label: "Auto", icon: Zap, rate: 12, base: 35, eta: "4 min" },
  { id: "car", label: "Car", icon: Car, rate: 18, base: 60, eta: "6 min" },
];

type PlacedRide = {
  id?: string;
  delivery_pin?: string;
  estimated_arrival_at?: string;
};

function BookRide() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [pickup, setPickup] = useState<LatLng | null>(null);
  const [drop, setDrop] = useState<LatLng | null>(null);
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [vehicle, setVehicle] = useState<Vehicle>("bike");
  const [placing, setPlacing] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => setMounted(true), []);

  const km = pickup && drop ? distanceKm(pickup, drop) : 0;
  const fareFor = (v: Vehicle) => {
    const cfg = VEHICLES.find((x) => x.id === v)!;
    return km > 0 ? Math.max(cfg.base, Math.round(km * cfg.rate)) : 0;
  };
  const fare = fareFor(vehicle);
  const deliveryFee = Math.max(0, Math.round(fare * 0.15));

  if (receipt) {
    return <OrderReceipt receipt={receipt} />;
  }

  const book = async () => {
    if (!user) return;
    if (!pickup || !drop) return toast.error("Drop pickup and drop pins on the map");
    if (!pickupAddress.trim() || !dropAddress.trim())
      return toast.error("Add pickup and drop addresses");
    setPlacing(true);
    try {
      const { ride } = await api.rides.create({
        pickup_lat: pickup.lat,
        pickup_lng: pickup.lng,
        pickup_address: pickupAddress,
        drop_lat: drop.lat,
        drop_lng: drop.lng,
        drop_address: dropAddress,
        fare_estimate: fare,
        vehicle_type: vehicle,
        notes,
      });
      const placed = ride as PlacedRide;
      setReceipt({
        id: placed.id,
        title: "Ride requested",
        total: fare,
        address: `${pickupAddress} → ${dropAddress}`,
        deliveryPin: placed.delivery_pin,
        estimatedAt: placed.estimated_arrival_at,
        trackKind: "ride",
        lines: [
          { label: `Base fare (${vehicle})`, amount: fare - deliveryFee },
          { label: "Platform fee", amount: deliveryFee },
        ],
        paymentNote: "Pay driver in cash after the ride",
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to request ride");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="page-shell mx-auto max-w-6xl">
      <div>
        <p className="eyebrow">Rides</p>
        <h1 className="page-title mt-1">Book a ride</h1>
        <p className="page-subtitle">Tap the map for pickup (green) then drop (red).</p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0 space-y-4">
          <div className="overflow-hidden rounded-xl border bg-card p-2 shadow-sm">
            {mounted ? (
              <PickerMap
                pickup={pickup}
                drop={drop}
                onChange={({ pickup: p, drop: d }) => {
                  setPickup(p);
                  setDrop(d);
                }}
                onAddressChange={(kind, address) => {
                  if (kind === "pickup") setPickupAddress(address);
                  else setDropAddress(address);
                }}
                height={380}
              />
            ) : (
              <div className="h-[380px] rounded-lg border bg-muted" />
            )}
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <MapPin className="h-4 w-4 text-primary" />
              </span>
              <h2 className="font-semibold tracking-tight">Route details</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <SavedAddressPicker
                  onSelect={({ address, location }) => {
                    setPickupAddress(address);
                    if (location) setPickup(location);
                  }}
                />
                <Label>Pickup address</Label>
                <Input
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="Where to pick up?"
                />
              </div>
              <div className="space-y-2">
                <Label>Drop address</Label>
                <Input
                  value={dropAddress}
                  onChange={(e) => setDropAddress(e.target.value)}
                  placeholder="Where to go?"
                />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Anything the rider should know?"
              />
            </div>
          </div>
        </div>

        <div className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold tracking-tight">Choose vehicle</h2>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {VEHICLES.map((v) => {
                const Icon = v.icon;
                const selected = vehicle === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVehicle(v.id)}
                    className={cn(
                      "btn-interactive rounded-lg border bg-card p-3 text-left transition-all",
                      selected
                        ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                        : "hover:border-primary/25 hover:bg-accent/40",
                    )}
                  >
                    <Icon
                      className={cn("h-5 w-5", selected ? "text-primary" : "text-muted-foreground")}
                    />
                    <div className="mt-2 text-sm font-semibold">{v.label}</div>
                    <div className="text-xs text-muted-foreground">ETA {v.eta}</div>
                    <div className="mt-1 text-sm font-bold">₹{fareFor(v.id) || "--"}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h2 className="font-semibold tracking-tight">Fare estimate</h2>
              <div className="mt-1 text-sm text-muted-foreground">Distance: {km.toFixed(2)} km</div>
            </div>
            <PriceBreakdown
              lines={[
                { label: `Fare (${vehicle})`, amount: fare - deliveryFee },
                { label: "Platform fee", amount: deliveryFee },
              ]}
              total={fare}
              paymentMethod="cash"
            />
            <Button className="w-full" onClick={book} disabled={placing || !pickup || !drop}>
              {placing ? "Requesting..." : `Request ${vehicle}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
