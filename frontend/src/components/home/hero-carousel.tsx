"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const slides = [
  {
    id: "slide-1",
    eyebrow: "New Season",
    heading: ["Sign up & get", "20% off"],
    subheading: "Fresh fashion drops and everyday essentials, delivered fast.",
    image: "https://picsum.photos/seed/hero-fashion/1600/700",
    cta: { label: "Shop Now", href: "/shop" },
  },
  {
    id: "slide-2",
    eyebrow: "Weekly Newsletter",
    heading: ["Tech & Gadgets", "Big Discount"],
    subheading: "Sign up for the daily newsletter",
    image: "https://picsum.photos/seed/hero-electronics/1600/700",
    cta: { label: "Subscribe", href: "#newsletter" },
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const slide = slides[active];

  const handleCtaClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith("#")) return;

    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", href);
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/70 bg-muted shadow-sm">
      <div className="relative h-[360px] w-full sm:h-[440px] lg:h-[540px]">
        <Image
          src={slide.image}
          alt=""
          fill
          priority
          className="object-cover dark:brightness-90"
        />

        {/* Theme-aware scrim: white in light mode, deep green-black in dark mode. */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
        <div className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-primary/15 blur-3xl dark:bg-primary/20" />

        <div className="container relative flex h-full flex-col items-start justify-center gap-4 py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-heading text-xs font-bold uppercase tracking-widest text-primary backdrop-blur-sm dark:border-primary/35 dark:bg-primary/15">
            {slide.eyebrow}
          </span>
          <h1 className="max-w-xl font-heading text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            {slide.heading[0]}
            <br />
            {slide.heading[1]}
          </h1>
          <p className="max-w-md text-base text-muted-foreground sm:text-lg">
            {slide.subheading}
          </p>
          <Button
            size="lg"
            asChild
            className="shadow-lg shadow-primary/20 hover:shadow-primary/30"
          >
            <Link
              href={slide.cta.href}
              onClick={(event) => handleCtaClick(event, slide.cta.href)}
            >
              {slide.cta.label}
            </Link>
          </Button>
        </div>
      </div>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border/60 bg-background/70 px-3 py-2 backdrop-blur">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "h-2.5 rounded-full transition-all duration-300",
              i === active
                ? "w-8 bg-primary"
                : "w-2.5 bg-foreground/25 hover:bg-foreground/40",
            )}
          />
        ))}
      </div>
    </section>
  );
}
