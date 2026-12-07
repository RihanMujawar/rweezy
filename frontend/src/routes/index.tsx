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
  Store,
  Clock3,
  Sparkles,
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
    accent: "group-hover:border-orange-500/30",
  },
  {
    icon: ShoppingBasket,
    title: "Grocery",
    desc: "Daily essentials delivered straight to your door.",
    tint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    accent: "group-hover:border-emerald-500/30",
  },
  {
    icon: Bike,
    title: "Rides",
    desc: "Book a ride from one tap to anywhere in the city.",
    tint: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    accent: "group-hover:border-blue-500/30",
  },
  {
    icon: Package,
    title: "Package Transfer",
    desc: "Send parcels across town with trusted riders.",
    tint: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    accent: "group-hover:border-violet-500/30",
  },
];

const stats = [
  { value: "4.9★", label: "Average rating" },
  { value: "40+", label: "Neighbourhoods" },
  { value: "12 min", label: "Median delivery" },
  { value: "24/7", label: "Live support" },
];

const highlights = [
  {
    icon: MapPinned,
    title: "Live tracking",
    desc: "Follow every order, ride, and parcel in real time on a single map.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by design",
    desc: "Verified partners and protected payments on every trip you take.",
  },
  {
    icon: Headphones,
    title: "Always supported",
    desc: "Real people ready to help whenever something needs sorting out.",
  },
  {
    icon: Clock3,
    title: "On your schedule",
    desc: "Order now or plan ahead — Rweezy works around the way you move.",
  },
];

const steps = [
  {
    title: "Choose a service",
    desc: "Pick food, groceries, a ride or a courier from one clean home screen.",
  },
  {
    title: "Confirm in seconds",
    desc: "Clear pricing, saved addresses and one-tap payments before you commit.",
  },
  {
    title: "Track to your door",
    desc: "Watch your rider move in real time and get notified at every step.",
  },
];

const testimonials = [
  {
    quote:
      "I stopped juggling four different apps. Food, groceries and my morning ride all live in one place now.",
    name: "Aarav Mehta",
    role: "Customer · Bengaluru",
  },
  {
    quote:
      "The live map is genuinely accurate. I know exactly when the rider will arrive instead of guessing.",
    name: "Priya Nair",
    role: "Customer · Kochi",
  },
  {
    quote:
      "Onboarding my restaurant took minutes, and the order dashboard is the clearest we've used.",
    name: "Rahul Verma",
    role: "Partner · Napoli Kitchen",
  },
];

function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-transparent">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
          <BrandLogo subtitle="Super app" />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <Link
              to="/"
              hash="services"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Services
            </Link>
            <Link
              to="/"
              hash="how-it-works"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              How it works
            </Link>
            <Link
              to="/"
              hash="why-rweezy"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Why Rweezy
            </Link>
          </nav>
          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Account">
            {user ? (
              <Button asChild className="btn-interactive">
                <Link to="/app">
                  Open app
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild className="btn-interactive hidden sm:inline-flex">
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
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="aurora" aria-hidden="true" />
          <div
            className="hero-grid pointer-events-none absolute inset-0 -z-10"
            aria-hidden="true"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-16 pt-14 md:px-6 md:pb-24 md:pt-20 lg:grid-cols-[1.02fr_0.98fr]">
            <div>
              <span className="pill">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                One app. Every errand.
              </span>
              <h1 className="mt-6 max-w-2xl text-[2.6rem] font-extrabold leading-[1.04] tracking-tight sm:text-5xl md:text-6xl">
                Everything you need, <span className="text-gradient">delivered with care.</span>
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
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" /> No hidden
                  fees
                </span>
                <span className="inline-flex items-center gap-2">
                  <Star className="h-4 w-4 text-accent-warm" aria-hidden="true" /> 4.9 average
                  rating
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPinned className="h-4 w-4 text-primary" aria-hidden="true" /> 40+
                  neighbourhoods
                </span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div
                className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/18 via-transparent to-accent-warm/15 blur-2xl"
                aria-hidden="true"
              />
              <div className="surface-card relative overflow-hidden p-3 shadow-xl">
                <div className="rounded-xl bg-muted/60 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="eyebrow">Live order</p>
                      <p className="mt-1 truncate text-sm font-semibold">
                        Dinner from Napoli Kitchen
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      On the way
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    <div className="h-2 overflow-hidden rounded-full bg-border">
                      <div className="h-2 w-2/3 rounded-full bg-gradient-to-r from-primary to-accent-warm" />
                    </div>
                    <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
                      <span>Confirmed</span>
                      <span>Picked up</span>
                      <span className="text-primary">Arriving</span>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-3 rounded-lg border bg-card p-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Bike className="h-4 w-4" aria-hidden="true" />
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
                        <service.icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[10px] font-semibold leading-tight text-muted-foreground">
                        {service.title.split(" ")[0]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="animate-float absolute -bottom-6 -left-4 hidden w-40 rounded-xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:block">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold leading-none">Order delivered</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">18 min · on time</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-card/50 p-3 backdrop-blur md:grid-cols-4 md:gap-4 md:p-4">
              {stats.map((stat) => (
                <div key={stat.label} className="stat-chip md:border-0 md:bg-transparent md:p-2">
                  <span className="stat-chip-value">{stat.value}</span>
                  <span className="stat-chip-label">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="scroll-mt-20 border-y border-border/70 bg-card/40">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow">Our services</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                  Four services, one experience
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Move between food, groceries, rides and courier without switching apps or losing
                track of anything.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <div key={service.title} className={`feature-tile group ${service.accent}`}>
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${service.tint}`}
                    >
                      <service.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  <h3 className="mt-4 text-base font-bold tracking-tight">{service.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {service.desc}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 md:px-6 md:py-20"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">How it works</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
              From tap to doorstep in three steps
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              A single, predictable flow for every service — so you always know what happens next.
            </p>
          </div>
          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div
              className="pointer-events-none absolute left-[16.6%] right-[16.6%] top-5 hidden h-px bg-gradient-to-r from-primary/30 via-border to-accent-warm/30 md:block"
              aria-hidden="true"
            />
            {steps.map((step, i) => (
              <div key={step.title} className="surface-card relative p-6">
                <div className="flex items-center gap-3">
                  <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px flex-1 bg-border md:hidden" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Rweezy */}
        <section id="why-rweezy" className="scroll-mt-20 border-y border-border/70 bg-card/40">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
              <div>
                <p className="eyebrow">Built for everyday life</p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                  Reliable from the first tap to the final doorstep
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Rweezy brings local restaurants, stores, riders and couriers together with clear
                  pricing and dependable support.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    { icon: Store, label: "Local partners" },
                    { icon: Bike, label: "Verified riders" },
                    { icon: ShieldCheck, label: "Protected payments" },
                  ].map((item) => (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground"
                    >
                      <item.icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {highlights.map((item) => (
                  <div key={item.title} className="feature-tile group">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <item.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-sm font-bold">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {testimonials.map((item) => (
                <figure key={item.name} className="surface-card flex flex-col p-6">
                  <div className="flex gap-0.5" role="img" aria-label="Rated 5 out of 5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-accent-warm text-accent-warm"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-border/70 pt-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {item.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </span>
                    <div>
                      <p className="text-xs font-semibold">{item.name}</p>
                      <p className="text-[11px] text-muted-foreground">{item.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 py-16 md:px-6 md:py-20">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-primary/15 bg-primary/[0.04] px-6 py-14 text-center md:px-12">
            <div className="aurora opacity-70" aria-hidden="true" />
            <div className="relative">
              <p className="eyebrow justify-center">Ready when you are</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                Your whole city, one tap away.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Create an account in a minute and get your first order moving today.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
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
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xs">
              <BrandLogo />
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Food, groceries, rides and package transfer — one dependable app for everyday life.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Services
                </p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  {["Food", "Grocery", "Rides", "Packages"].map((label) => (
                    <li key={label}>
                      <Link to="/register" className="transition-colors hover:text-foreground">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Company
                </p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  <li>
                    <Link
                      to="/register-partner"
                      className="transition-colors hover:text-foreground"
                    >
                      Become a partner
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-foreground">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-foreground">
                      Sign up
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="hidden sm:block">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Support
                </p>
                <ul className="mt-3 space-y-2 text-muted-foreground">
                  <li>Help centre</li>
                  <li>Safety</li>
                  <li>Contact us</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground md:flex-row">
            <p>© {new Date().getFullYear()} Rweezy. All rights reserved.</p>
            <p className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Secure payments · Verified partners
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
