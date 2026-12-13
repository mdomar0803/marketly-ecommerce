"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const slides = [
  {
    id: "slide-1",
    eyebrow: "100% Organic",
    heading: ["Sign up & get", "20% off"],
    subheading: "Everyday fresh vegetables, delivered fast.",
    image: "https://picsum.photos/seed/hero-veggies/1600/700",
    cta: { label: "Shop Now", href: "/shop" },
  },
  {
    id: "slide-2",
    eyebrow: "Weekly Newsletter",
    heading: ["Fresh Vegetables", "Big Discount"],
    subheading: "Sign up for the daily newsletter",
    image: "https://picsum.photos/seed/hero-fruit/1600/700",
    cta: { label: "Subscribe", href: "#newsletter" },
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();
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
    <section className="relative overflow-hidden rounded-3xl border border-border/60 shadow-card">
      <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[560px]">
        <Image
          src={slide.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover dark:brightness-90"
        />

        {/* Brand scrim keeps the artwork vivid while the copy stays readable. */}
        <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/85 to-secondary/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary/70 via-transparent to-transparent" />
        <div className="pointer-events-none absolute -right-20 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />

        <motion.div
          key={active}
          className="container relative flex h-full flex-col items-start justify-center gap-4 py-10"
          initial={reduceMotion ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.09, delayChildren: 0.05 },
            },
          }}
        >
          <motion.span
            variants={itemVariants}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-heading text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm"
          >
            {slide.eyebrow}
          </motion.span>
          <motion.h1
            variants={itemVariants}
            className="max-w-xl font-heading text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl"
          >
            {slide.heading[0]}
            <br />
            {slide.heading[1]}
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="max-w-md text-base text-white/80 sm:text-lg"
          >
            {slide.subheading}
          </motion.p>
          <motion.div variants={itemVariants}>
            <Button size="lg" asChild>
              <Link
                href={slide.cta.href}
                onClick={(event) => handleCtaClick(event, slide.cta.href)}
              >
                {slide.cta.label}
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-secondary/40 px-3 py-2 backdrop-blur">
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
                : "w-2.5 bg-white/50 hover:bg-white/80",
            )}
          />
        ))}
      </div>
    </section>
  );
}
