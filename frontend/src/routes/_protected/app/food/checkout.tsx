import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useFoodCart } from "@/lib/food-cart";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { DeliveryPinMap, type LatLng } from "@/components/lazy-route-map";
import { PriceBreakdown } from "@/components/price-breakdown";
import { PaymentMethodPicker, type PaymentMethod } from "@/components/payment-method-picker";
import { SavedAddressPicker } from "@/components/saved-address-picker";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { OrderReceipt, type ReceiptData } from "@/components/order-receipt";
import { ArrowLeft, MapPin, ReceiptText, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/_protected/app/food/checkout")({
  component: Checkout,
});

type PlacedOrder = {
  id?: string;
  delivery_pin?: string;
  estimated_delivery_at?: string;
};

function Checkout() {
  const cart = useFoodCart();
  const { user } = useAuth();
  const [address, setAddress] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState<LatLng | null>(null);
  const [notes, setNotes] = useState("");
  const [contactless, setContactless] = useState(false);
  const [addresses, setAddresses] = useState<
    { id: string; label: string; address: string; lat?: number | null; lng?: number | null }[]
  >([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const itemsTotal = cart.total();
  const deliveryFee = Math.max(20, Math.round(itemsTotal * 0.08));
  const orderTotal = itemsTotal + deliveryFee;

  useEffect(() => {
    api.profile
      .getAddresses()
      .then((data) => setAddresses((data.addresses as typeof addresses) ?? []))
      .catch(() => setAddresses([]));
  }, []);

  if (receipt) {
    return <OrderReceipt receipt={receipt} />;
  }

  if (cart.items.length === 0) {
    return (
      <div className="page-shell mx-auto max-w-3xl">
        <div className="rounded-xl border border-dashed bg-card p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
            <ShoppingBag className="h-7 w-7 text-primary" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Your cart is empty</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add items from a restaurant to place your order.
          </p>
          <Button asChild className="mt-5 min-h-11">
            <Link to="/app/food">Browse restaurants</Link>
          </Button>
        </div>
      </div>
    );
  }

  const placeOrder = async () => {
    if (!user || !cart.restaurantId) return;
    const parsed = checkoutSchema.safeParse({ address, deliveryLocation, items: cart.items });
    if (!parsed.success) {
      const nextErrors = fieldErrors(parsed.error);
      setErrors(nextErrors);
      toast.error(Object.values(nextErrors)[0] ?? "Please check checkout details");
      return;
    }
    setErrors({});
    setPlacing(true);
    const total = orderTotal;
    const lines = cart.items.map((i) => ({
      label: `${i.quantity} × ${i.name}`,
      amount: i.price * i.quantity,
    }));
    try {
      const { order } = await api.orders.placeFood({
        restaurant_id: cart.restaurantId,
        delivery_address: parsed.data.address,
        delivery_lat: parsed.data.deliveryLocation.lat,
        delivery_lng: parsed.data.deliveryLocation.lng,
        notes,
        total,
        payment_method: paymentMethod,
        contactless_delivery: contactless,
        items: cart.items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
      });
      const placed = order as PlacedOrder;
      cart.clear();
      setReceipt({
        id: placed.id,
        title: "Order confirmed",
        total,
        address: parsed.data.address,
        deliveryPin: placed.delivery_pin,
        estimatedAt: placed.estimated_delivery_at,
        trackKind: "food",
        lines: [...lines, { label: "Delivery fee", amount: deliveryFee }],
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="page-shell mx-auto max-w-6xl">
      <Link
        to="/app/food"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to food
      </Link>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1 className="page-title mt-1">Confirm your order</h1>
          <p className="page-subtitle">Review items, set delivery details, and place the order.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm text-muted-foreground shadow-sm">
          <ReceiptText className="h-4 w-4 text-primary" />
          {cart.items.reduce((s, i) => s + i.quantity, 0)} item
          {cart.items.reduce((s, i) => s + i.quantity, 0) === 1 ? "" : "s"}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-semibold tracking-tight">Delivery details</h2>
                <p className="text-sm text-muted-foreground">Where should we deliver this order?</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <SavedAddressPicker
                addresses={addresses}
                selectedAddress={address}
                onSelect={({ address: nextAddress, location }) => {
                  setAddress(nextAddress);
                  if (location) setDeliveryLocation(location);
                }}
              />

              <div className="space-y-2">
                <Label htmlFor="food-delivery-address">Delivery address</Label>
                <Input
                  id="food-delivery-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, building, apt..."
                  className="min-h-11"
                />
                {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
              </div>

              <div className="space-y-2">
                <Label>Pin delivery location</Label>
                <div className="overflow-hidden rounded-xl border">
                  <DeliveryPinMap
                    value={deliveryLocation}
                    onChange={setDeliveryLocation}
                    onAddressChange={setAddress}
                  />
                </div>
                {errors.deliveryLocation && (
                  <p className="text-xs text-destructive">{errors.deliveryLocation}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Dropping a pin helps the delivery partner find you faster.
                </p>
              </div>

              <label className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3.5">
                <Checkbox
                  id="contactless"
                  checked={contactless}
                  onCheckedChange={(value) => setContactless(value === true)}
                  className="mt-0.5"
                />
                <div>
                  <span className="text-sm font-medium">Contactless delivery</span>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Leave the order at the door when possible.
                  </p>
                </div>
              </label>

              <div className="space-y-2">
                <Label htmlFor="food-notes">Notes (optional)</Label>
                <Textarea
                  id="food-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Door code, instructions..."
                  className="min-h-[96px] resize-y"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="font-semibold tracking-tight">Payment</h2>
            <p className="mt-1 text-sm text-muted-foreground">Choose how you want to pay.</p>
            <div className="mt-4">
              <PaymentMethodPicker value={paymentMethod} onChange={setPaymentMethod} />
            </div>
          </section>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20">
          <section className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold tracking-tight">Order summary</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Review your items before placing.
                </p>
              </div>
            </div>

            <div className="mt-4 divide-y rounded-lg border">
              {cart.items.map((i) => (
                <div
                  key={i.id}
                  className="flex items-start justify-between gap-4 px-3.5 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{i.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Qty {i.quantity}</p>
                  </div>
                  <span className="shrink-0 font-medium">₹{(i.price * i.quantity).toFixed(0)}</span>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Items are rechecked for availability and price before the order is created.
            </p>
          </section>

          <PriceBreakdown
            lines={[
              ...cart.items.map((i) => ({
                label: `${i.quantity} × ${i.name}`,
                amount: i.price * i.quantity,
              })),
              { label: "Delivery fee", amount: deliveryFee },
            ]}
            total={orderTotal}
            paymentMethod={paymentMethod}
          />

          <Button onClick={placeOrder} disabled={placing} className="min-h-12 w-full shadow-sm">
            {placing ? "Placing order..." : `Place order — ₹${orderTotal.toFixed(0)}`}
          </Button>
          <p className="px-1 text-center text-xs text-muted-foreground">
            By placing this order, you confirm your delivery details are correct.
          </p>
        </div>
      </div>
    </div>
  );
}
