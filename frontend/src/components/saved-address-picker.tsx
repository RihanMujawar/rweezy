import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import type { LatLng } from "@/lib/geo";
import { MapPin } from "lucide-react";

type Address = {
  id: string;
  label: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
};

type SelectPayload = { address: string; location: LatLng | null };

export function SavedAddressPicker({
  onSelect,
  addresses: providedAddresses,
  selectedAddress,
}: {
  onSelect: (payload: SelectPayload) => void;
  addresses?: Address[];
  selectedAddress?: string;
}) {
  const [fetchedAddresses, setFetchedAddresses] = useState<Address[]>([]);

  useEffect(() => {
    if (providedAddresses) return;
    api.profile
      .getAddresses()
      .then((data) => setFetchedAddresses((data.addresses as Address[]) ?? []))
      .catch(() => setFetchedAddresses([]));
  }, [providedAddresses]);

  const addresses = providedAddresses ?? fetchedAddresses;
  if (addresses.length === 0) return null;

  const selectedId = addresses.find((item) => item.address === selectedAddress)?.id ?? "";

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Saved address</Label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <select
          className="flex min-h-11 w-full appearance-none rounded-lg border border-input bg-card py-2 pl-10 pr-10 text-sm shadow-xs transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring"
          value={selectedId}
          onChange={(event) => {
            const selected = addresses.find((item) => item.id === event.target.value);
            if (!selected) return;
            onSelect({
              address: selected.address,
              location:
                selected.lat != null && selected.lng != null
                  ? { lat: selected.lat, lng: selected.lng }
                  : null,
            });
          }}
        >
          <option value="" disabled>
            Choose a saved address
          </option>
          {addresses.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} — {item.address}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Selecting a saved address will fill the fields below.
      </p>
    </div>
  );
}
