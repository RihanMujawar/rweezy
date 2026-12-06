export function PriceBreakdown({
  lines,
  total,
  paymentMethod = "cash",
}: {
  lines: { label: string; amount: number }[];
  total: number;
  paymentMethod?: string;
}) {
  const paymentLabel =
    paymentMethod === "cash"
      ? "Cash on delivery"
      : paymentMethod === "online"
        ? "Online payment"
        : paymentMethod === "wallet"
          ? "Wallet balance"
          : "Prepaid";

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold tracking-tight">Price breakdown</h3>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
          {paymentLabel}
        </span>
      </div>
      <div className="mt-4 space-y-2.5 text-sm">
        {lines.map((line) => (
          <div key={line.label} className="flex items-start justify-between gap-4">
            <span className="text-muted-foreground">{line.label}</span>
            <span className="shrink-0 font-medium tabular-nums">₹{line.amount.toFixed(0)}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 border-t pt-4">
        <span className="text-sm font-semibold">Total</span>
        <span className="text-lg font-bold tracking-tight tabular-nums">₹{total.toFixed(0)}</span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Inclusive of calculated delivery charges shown above.
      </p>
    </div>
  );
}
