import { cn } from "@/lib/utils";

export function LoadingSkeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function PageLoadingSkeleton() {
  return (
    <div className="page-shell mx-auto max-w-7xl space-y-4">
      <LoadingSkeleton className="h-8 w-48" />
      <LoadingSkeleton className="h-32 w-full rounded-xl" />
      <LoadingSkeleton className="h-32 w-full rounded-xl" />
      <LoadingSkeleton className="h-32 w-full rounded-xl" />
    </div>
  );
}
