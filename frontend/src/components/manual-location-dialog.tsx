import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { api } from "@/lib/api";
import { toast } from "sonner";

interface Suggestion {
  id: string;
  label: string;
  point: { lat: number; lng: number };
}

export function ManualLocationDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { setLocation, setAddress } = useLocation();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runSearch = async (val: string) => {
    if (val.length < 2) {
      setSuggestions([]);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    try {
      const results = await api.catalog.searchLocations(val, abortControllerRef.current.signal);
      const mapped: Suggestion[] = (results ?? []).map((loc: any) => ({
        id: loc.town,
        label: loc.town,
        point: { lat: loc.lat, lng: loc.lng },
      }));
      setSuggestions(mapped);
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error("Search failed", err);
      }
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) runSearch(query);
      else setSuggestions([]);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (s: Suggestion) => {
    setLocation(s.point);
    setAddress(s.label);
    onOpenChange(false);
    toast.success("Location set to " + s.label.split(",")[0]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-[425px]">
        <DialogHeader className="border-b px-6 py-5">
          <DialogTitle className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MapPin className="h-4 w-4" />
            </span>
            Set your location
          </DialogTitle>
          <DialogDescription>
            Enter your town name and pincode to see what&apos;s available in your area.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search location..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 pl-10"
              autoFocus
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
          </div>

          <div className="max-h-[300px] space-y-1 overflow-y-auto pr-1">
            {suggestions.map((s) => (
              <button
                key={s.id}
                onClick={() => handleSelect(s)}
                className="group flex w-full items-start gap-3 rounded-lg border border-transparent p-3 text-left transition-colors hover:border-border hover:bg-muted/60"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                <span className="text-sm font-medium leading-tight">{s.label}</span>
              </button>
            ))}
            {query.length >= 2 && !loading && suggestions.length === 0 && (
              <div className="space-y-2 py-10 text-center text-muted-foreground">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-muted">
                  <MapPin className="h-5 w-5 opacity-50" />
                </span>
                <p className="text-sm font-semibold text-foreground">No service here yet</p>
                <p className="text-xs">We&apos;re expanding rapidly — check back soon.</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
