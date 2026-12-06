import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export type ReceiptData = {
  id?: string;
  title: string;
  total: number;
  lines: { label: string; amount: number }[];
  address?: string;
  deliveryPin?: string;
  estimatedAt?: string;
  paymentNote?: string;
  trackKind?: "food" | "grocery" | "ride" | "package";
};

export function OrderReceipt({ receipt }: { receipt: ReceiptData }) {
  const eta = receipt.estimatedAt ? new Date(receipt.estimatedAt) : null;

  return (
    <div className="page-shell mx-auto max-w-2xl">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Receipt</p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight">{receipt.title}</h1>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            #{receipt.id?.slice(0, 8) ?? "pending"}
          </span>
        </div>
        <ReceiptBody receipt={receipt} eta={eta} />
      </div>
    </div>
  );
}

function ReceiptBody({ receipt, eta }: { receipt: ReceiptData; eta: Date | null }) {
  return (
    <>
      <div className="mt-6 space-y-2.5 text-sm">
        {receipt.lines.map((line) => (
          <div key={line.label} className="flex justify-between">
            <span className="text-muted-foreground">{line.label}</span>
            <span className="font-medium">₹{line.amount.toFixed(0)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t pt-3 text-base font-bold">
          <span>Total</span>
          <span>₹{receipt.total.toFixed(0)}</span>
        </div>
        {receipt.address && (
          <p className="pt-2 text-muted-foreground">
            <span className="font-medium text-foreground">Deliver to: </span>
            {receipt.address}
          </p>
        )}
        {eta && <p className="text-muted-foreground">Estimated arrival: {eta.toLocaleString()}</p>}
        {receipt.deliveryPin && (
          <p className="rounded-lg border bg-muted px-3 py-2 font-mono text-base font-semibold">
            Delivery PIN: {receipt.deliveryPin}
          </p>
        )}
        <p className="text-muted-foreground">{receipt.paymentNote ?? "Payment: cash/online"}</p>
      </div>
      <Button asChild className="mt-6 w-full">
        <Link to="/app/orders">View orders</Link>
      </Button>
      {receipt.id && receipt.trackKind && (
        <Button asChild variant="outline" className="mt-2 w-full">
          <Link to="/app/track" search={{ id: receipt.id, kind: receipt.trackKind }}>
            Track order
          </Link>
        </Button>
      )}
    </>
  );
}
