import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle, MessageCircle, Phone, RotateCcw, Truck } from "lucide-react";

export const Route = createFileRoute("/_protected/app/support")({
  component: SupportPage,
});

function SupportPage() {
  const [issue, setIssue] = useState("delayed");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = () => {
    if (!details.trim()) {
      toast.error("Describe your issue so we can help");
      return;
    }
    setSubmitted(true);
    toast.success("Support request recorded. Our team will follow up.");
  };

  if (submitted) {
    return (
      <div className="page-shell mx-auto flex max-w-2xl flex-col items-center py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/10">
          <CheckCircle className="h-7 w-7 text-emerald-500" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">We received your request</h1>
        <p className="mt-2 max-w-md text-muted-foreground">
          Your support ticket is open. For now, check active orders or chat with your rider on the
          track page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link to="/app/orders">My orders</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/app">Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell mx-auto max-w-2xl">
      <div>
        <p className="eyebrow">Support</p>
        <h1 className="page-title mt-1">Help &amp; support</h1>
        <p className="page-subtitle">
          Report delays, wrong items, cancellations, refunds, or rider contact issues.
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" className="h-auto justify-start gap-3 rounded-xl p-4">
          <Link to="/app/track" search={{ id: "", kind: "food" }}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Truck className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-semibold">Track active order</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-auto justify-start gap-3 rounded-xl p-4">
          <Link to="/app/orders">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <RotateCcw className="h-4 w-4 text-primary" />
            </span>
            <span className="text-sm font-semibold">Order history</span>
          </Link>
        </Button>
      </div>

      <div className="mt-6 space-y-5 rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div>
          <p className="eyebrow">New request</p>
          <h2 className="mt-1 text-lg font-bold tracking-tight">Tell us what happened</h2>
        </div>
        <div className="space-y-2">
          <Label>What do you need help with?</Label>
          <Select value={issue} onValueChange={setIssue}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="delayed">Order delayed</SelectItem>
              <SelectItem value="wrong">Wrong or missing items</SelectItem>
              <SelectItem value="cancel">Cancel before pickup</SelectItem>
              <SelectItem value="refund">Refund request</SelectItem>
              <SelectItem value="rider">Contact rider / delivery partner</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Details</Label>
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Order ID, what happened, and what you need..."
            rows={5}
          />
        </div>
        <Button className="w-full" onClick={submit}>
          Submit request
        </Button>
        <div className="space-y-2 border-t pt-4">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <MessageCircle className="h-3.5 w-3.5" />
            For live orders, use in-app chat on the track screen.
          </p>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Phone className="h-3.5 w-3.5" />
            Emergency support line: +91 90000 00001
          </p>
        </div>
      </div>
    </div>
  );
}
