import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/motion/reveal";

const stats = [
  { value: "25k+", label: "Orders delivered" },
  { value: "500+", label: "Local vendors" },
  { value: "12k+", label: "Happy customers" },
  { value: "4.8/5", label: "Average rating" },
];

const values = [
  {
    icon: Leaf,
    title: "Freshness first",
    description:
      "Produce is picked the same day it ships. If it is not good enough for our own tables, it never reaches yours.",
  },
  {
    icon: HeartHandshake,
    title: "Local by default",
    description:
      "We partner with neighborhood farmers and makers so more of every purchase stays in the community.",
  },
  {
    icon: Truck,
    title: "Fast, careful delivery",
    description:
      "Cold-chain packing and live order tracking keep everything from eggs to herbs in perfect condition.",
  },
  {
    icon: ShieldCheck,
    title: "Honest pricing",
    description:
      "Straightforward prices, no surprise fees, and a fair return policy when something is not right.",
  },
];

const milestones = [
  {
    year: "2019",
    title: "A market stall in Dhaka",
    description:
      "Marketly started with three vendors, one pickup van, and a promise to make fresh food easier to find.",
  },
  {
    year: "2022",
    title: "Going online",
    description:
      "We launched our storefront so families could order market-fresh groceries without leaving home.",
  },
  {
    year: "2026",
    title: "A growing community",
    description:
      "Today hundreds of local producers reach thousands of households through a single trusted platform.",
  },
];

const promisePoints = [
  "Hand-checked produce from trusted local growers",
  "Same-day dispatch on every confirmed order",
  "Transparent pricing with no hidden charges",
  "Support that answers like a neighbor, not a script",
];

export function AboutContent() {
  return (
    <div className="flex flex-col gap-16 py-6 lg:gap-20 lg:py-10">
      {/* Hero */}
      <section className="container">
        <Reveal>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-heading text-xs font-bold uppercase tracking-widest text-primary">
              <Sparkles className="size-3.5" />
              Our Story
            </span>

            <h1 className="max-w-xl text-4xl leading-tight text-foreground sm:text-5xl">
              Bringing the freshest market to your door
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Marketly connects local growers and trusted makers with your
              kitchen. We believe everyday essentials should be fresh, fairly
              priced, and delivered with care.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" asChild>
                <Link href="/shop">
                  Shop the market
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/contact-us">Talk to us</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                Dhaka, Bangladesh
              </span>
              <span className="flex items-center gap-2">
                <Clock className="size-4 text-primary" />
                Same-day delivery
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-muted shadow-sm">
              <Image
                src="https://picsum.photos/seed/marketly-about-hero/1200/900"
                alt="Fresh produce at a local market"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover dark:brightness-90"
              />
            </div>

            <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-lg sm:left-8">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sprout className="size-5" />
              </span>
              <div>
                <p className="font-heading text-sm font-bold text-foreground">
                  100% locally sourced
                </p>
                <p className="text-xs text-muted-foreground">
                  Fresh from nearby farms
                </p>
              </div>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Stats */}
      <section className="container">
        <Reveal>
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1 text-center">
              <span className="font-heading text-3xl font-bold text-primary sm:text-4xl">
                {stat.value}
              </span>
              <span className="text-xs text-muted-foreground sm:text-sm">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
        </Reveal>
      </section>

      {/* Mission */}
      <section className="container">
        <Reveal>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 grid grid-cols-2 gap-4 lg:order-1">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-border/70 bg-muted">
              <Image
                src="https://picsum.photos/seed/marketly-about-farm/800/1000"
                alt="A local farmer inspecting fresh vegetables"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-2xl border border-border/70 bg-muted">
              <Image
                src="https://picsum.photos/seed/marketly-about-basket/800/1000"
                alt="A basket of freshly delivered groceries"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="order-1 flex flex-col gap-5 lg:order-2">
            <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
              Why we exist
            </span>
            <h2 className="text-3xl leading-tight text-foreground sm:text-4xl">
              Better groceries, built around real people
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              We grew up shopping at crowded markets where the best produce
              disappeared before noon — and where the people who grew it rarely
              got a fair share. Marketly is our answer: one place where
              shoppers get freshness and convenience, and local vendors get a
              dependable way to reach them.
            </p>

            <ul className="flex flex-col gap-3">
              {promisePoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm text-foreground"
                >
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
        </Reveal>
      </section>

      {/* Values */}
      <section className="container">
        <Reveal>
        <div className="mb-8 max-w-2xl">
          <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
            What guides us
          </span>
          <h2 className="mt-2 text-3xl leading-tight text-foreground sm:text-4xl">
            Values we shop by
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Every order is a small vote for the kind of food system we want to
            build together.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {values.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="font-heading text-lg font-bold text-foreground">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
        </Reveal>
      </section>

      {/* Timeline */}
      <section className="container">
        <Reveal>
        <div className="rounded-2xl border border-border bg-muted/40 p-6 sm:p-10">
          <div className="mb-8 max-w-2xl">
            <span className="font-heading text-xs font-bold uppercase tracking-widest text-primary">
              Our journey
            </span>
            <h2 className="mt-2 text-3xl leading-tight text-foreground sm:text-4xl">
              From a single stall to your doorstep
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {milestones.map((milestone) => (
              <div key={milestone.year} className="relative flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-heading text-2xl font-bold text-primary">
                    {milestone.year}
                  </span>
                  <Separator className="flex-1" />
                </div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  {milestone.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {milestone.description}
                </p>
              </div>
            ))}
          </div>
        </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="container">
        <Reveal>
        <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/15 via-accent to-primary/5 px-6 py-10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl leading-tight text-foreground sm:text-3xl">
                Ready to fill your basket?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Browse the market, meet our vendors, and get fresh essentials
                delivered today.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <Link href="/shop">
                  <PackageCheck className="size-4" />
                  Start shopping
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/contact-us">
                  <Users className="size-4" />
                  Partner with us
                </Link>
              </Button>
            </div>
          </div>
        </div>
        </Reveal>
      </section>
    </div>
  );
}
