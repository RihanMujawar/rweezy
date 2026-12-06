import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth-context";
import { LocationProvider } from "@/lib/location-context";
import { Toaster } from "@/components/ui/sonner";
import { SystemThemeSync } from "@/components/system-theme-sync";
import { AndroidAppDownloadPrompt } from "@/components/android-app-download-prompt";
import { BrandLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="auth-backdrop flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
      <BrandLogo className="mb-10" />
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
        Error 404
      </p>
      <h1 className="mt-3 text-6xl font-extrabold tracking-tight">Page not found</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link to="/">Go home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/app">Open dashboard</Link>
        </Button>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "light dark" },
      { title: "Rweezy — Food, Rides, Packages & Grocery" },
      {
        name: "description",
        content:
          "Your all-in-one super app for food delivery, rides, package transfer, and grocery delivery.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{localStorage.removeItem("rweezy-theme");if(window.matchMedia("(prefers-color-scheme: dark)").matches){document.documentElement.classList.add("dark");}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AuthProvider>
      <LocationProvider>
        <SystemThemeSync />
        <AndroidAppDownloadPrompt />
        <Outlet />
        <Toaster richColors position="top-right" />
      </LocationProvider>
    </AuthProvider>
  );
}
