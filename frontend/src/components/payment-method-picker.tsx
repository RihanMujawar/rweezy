import { Label } from "@/components/ui/label";
import { Banknote, CreditCard, Wallet } from "lucide-react";

export type PaymentMethod = "cash" | "online" | "wallet" | "demo";

const OPTIONS: {
  value: PaymentMethod;
  label: string;
  hint: string;
  icon: typeof Banknote;
}[] = [
  { value: "cash", label: "Cash", hint: "Pay on delivery or at pickup", icon: Banknote },
  { value: "online", label: "Online", hint: "UPI or card payment", icon: CreditCard },
  { value: "wallet", label: "Wallet", hint: "Use your Rweezy balance", icon: Wallet },
];

export function PaymentMethodPicker({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}) {
  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Payment method</Label>
      <div className="grid gap-3 sm:grid-cols-3">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                selected
                  ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/30"
                  : "bg-background hover:border-primary/30 hover:bg-muted/30"
              }`}
            >
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{option.label}</span>
                  {selected && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                </div>
                <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {option.hint}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
