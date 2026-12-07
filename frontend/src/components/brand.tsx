import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("brand-mark", className)} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M7 19V6.5A1.5 1.5 0 0 1 8.5 5h5.25a4.25 4.25 0 0 1 0 8.5H10.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m13.25 13.5 3.75 5.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({
  className,
  compact = false,
  subtitle,
}: {
  className?: string;
  compact?: boolean;
  subtitle?: string;
}) {
  return (
    <Link
      to="/"
      className={cn("group inline-flex items-center gap-2.5 rounded-lg outline-none", className)}
      aria-label={compact ? "Rweezy home" : undefined}
    >
      <BrandMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[1.15rem] font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary">
            Rweezy
          </span>
          {subtitle && (
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
