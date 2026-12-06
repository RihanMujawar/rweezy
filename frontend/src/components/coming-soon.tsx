import { Construction } from "lucide-react";

export function ComingSoon({ title, description }: { title: string; description?: string }) {
  return (
    <div className="page-shell mx-auto max-w-2xl py-20 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Construction className="h-7 w-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-tight">{title}</h1>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

export function RoleGate({
  allowed,
  hasAny,
  children,
}: {
  allowed: string[];
  hasAny: boolean;
  children: React.ReactNode;
}) {
  if (!hasAny) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Access denied</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          You need one of these roles: {allowed.join(", ")}. Ask an admin to assign it.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
