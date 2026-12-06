import { createFileRoute, Link } from "@tanstack/react-router";
import {
  UtensilsCrossed,
  Bike,
  Package,
  ShoppingBasket,
  ArrowRight,
  ShieldCheck,
  MapPinned,
  Headphones,
  Star,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  component: Landing,
});

const services = [
  {
    icon: UtensilsCrossed,
    title: "Food Delivery",
    desc: "Order from your favourite restaurants in minutes.",
    tint: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  {
    icon: Bike,
    title: "Rides",
    desc: "Book a ride from one tap to anywhere in the city.",
    tint: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    icon: Package,
    title: "Package Transfer",
    desc: "Send parcels across town with trusted riders.",
    tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: ShoppingBasket,
    title: "Grocery",
    desc: "Daily essentials delivered straight to your door.",
    tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
];

const highlights = [
  {
    icon: MapPinned,
    title: "Live tracking",
    desc: "Follow every order, ride, and parcel in real time.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by design",
    desc: "Verified partners and protected payments on every trip.",
  },
  {
    icon: Headphones,
    title: "Always supported",
    desc: "Real people ready to help whenever you need them.",
  },
];

function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-transparent">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <BrandLogo />
          <nav className="flex items-center gap-1.5 sm:gap-2">
            {user ? (
              <Button asChild className="btn-interactive">
                <Link to="/app">Open app</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild className="btn-interactive">
                  <Link to="/login">Log in</Link>
                </Button>
                <Button asChild className="btn-interactive">
                  <Link to="/register">Get started</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="animate-fade-in-up">
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_60%_60%_at_50%_0%,oklch(0.52_0.105_187/12%),transparent_70%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                One app. Every errand.
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight md:text-6xl">
                Everything you need, <span className="text-primary">delivered with care.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Food, rides, packages and groceries — all in one app. Built for your city, your
                schedule, and the way you move.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" asChild className="btn-interactive">
                  <Link to={user ? "/app" : "/register"}>
                    {user ? "Open your dashboard" : "Create your account"}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="btn-interactive">
                  <Link to="/login">I already have an account</Link>
                </Button>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> No hidden fees
                </span>
                <span className="inline-flex items-center gap-2">
                  <Star className="h-4 w-4 text-amber-500" /> 4.9 average rating
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPinned className="h-4 w-4 text-primary" /> 40+ neighbourhoods
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/15 via-transparent to-blue-500/10 blur-2xl" />
              <div className="surface-card overflow-hidden p-3 shadow-xl">
                <div className="rounded-xl bg-muted/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        Live order
                      </p>
                      <p className="mt-1 text-sm font-semibold">Dinner from Napoli Kitchen</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      On the way
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    <div className="h-2 rounded-full bg-border">
                      <div className="h-2 w-2/3 rounded-full bg-primary" />
                    </div>
                    <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
                      <span>Confirmed</span>
                      <span>Picked up</span>
                      <span className="text-primary">Arriving</span>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-3 rounded-lg border bg-card p-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Bike className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">Arjun is your rider</p>
                      <p className="text-[11px] text-muted-foreground">2 min away · 4.9 ★</p>
                    </div>
                    <span className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                      Track
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 p-3 pt-4">
                  {services.map((service) => (
                    <div
                      key={service.title}
                      className="flex flex-col items-center gap-1.5 rounded-lg border border-transparent p-2 text-center transition-colors hover:border-border hover:bg-muted/50"
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${service.tint}`}
                      >
                        <service.icon className="h-4 w-4" />
                      </span>
                      <span className="text-[10px] font-semibold leading-tight text-muted-foreground">
                        {service.title.split(" ")[0]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-border/70 bg-card/40">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow">Our services</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                  Four services, one experience
                </h2>
              </div>
              <p className="max-w-md text-sm text-muted-foreground">
                Move between food, groceries, rides and courier without switching apps or losing
                track of anything.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="surface-card surface-interactive group flex flex-col p-5"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${service.tint}`}
                  >
                    <service.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold tracking-tight">{service.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {service.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow">Built for everyday life</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                Reliable from the first tap to the final doorstep
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                Rweezy brings local restaurants, stores, riders and couriers together with clear
                pricing and dependable support.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {highlights.map((item) => (
                <div key={item.title} className="surface-card p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-20 md:px-6">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.04] px-6 py-12 text-center md:px-12">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">Ready when you are.</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              Create an account in a minute and get your first order moving today.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild className="btn-interactive">
                <Link to={user ? "/app" : "/register"}>
                  {user ? "Go to app" : "Get started free"}
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="btn-interactive">
                <Link to="/register-partner">Become a partner</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground md:flex-row md:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo />
          </div>
          <p>© {new Date().getFullYear()} Rweezy. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="transition-colors hover:text-foreground">
              Log in
            </Link>
            <Link to="/register" className="transition-colors hover:text-foreground">
              Sign up
            </Link>
            <Link to="/register-partner" className="transition-colors hover:text-foreground">
              Partners
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
