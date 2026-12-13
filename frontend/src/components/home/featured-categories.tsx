"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CookingPot,
  Cpu,
  Dumbbell,
  Laptop,
  Package,
  Shirt,
  type LucideIcon,
} from "lucide-react";

import type { HomeCategory } from "@/lib/types/home";
import { cn } from "@/lib/utils";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";

const categoryIcons: Record<string, LucideIcon> = {
  electronics: Cpu,
  clothing: Shirt,
  books: BookOpen,
  "home-kitchen": CookingPot,
  "sports-fitness": Dumbbell,
  laptop: Laptop,
};

const categoryTones = [
  "bg-primary/10 text-primary",
  "bg-warning/10 text-warning",
  "bg-new/10 text-new",
  "bg-destructive/10 text-destructive",
  "bg-primary/10 text-primary",
  "bg-warning/10 text-warning",
];

export function FeaturedCategories({
  categories,
}: {
  categories: HomeCategory[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const visibleCategories = categories.filter(
    (category) => category.product_count > 0,
  );

  const updateScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    setCanScrollLeft(scroller.scrollLeft > 1);
    setCanScrollRight(
      scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1,
    );
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    updateScrollState();

    scroller.addEventListener("scroll", updateScrollState, { passive: true });

    // Track container resizes (viewport changes) and card width changes.
    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(scroller);
    Array.from(scroller.children).forEach((child) => {
      resizeObserver.observe(child);
    });

    return () => {
      scroller.removeEventListener("scroll", updateScrollState);
      resizeObserver.disconnect();
    };
  }, [updateScrollState, visibleCategories.length]);

  const scrollByPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  if (visibleCategories.length === 0) return null;

  return (
    <section aria-labelledby="featured-categories-heading">
      <Reveal className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2
          id="featured-categories-heading"
          className="flex items-center gap-3 font-heading text-xl font-bold text-foreground sm:text-2xl"
        >
          <span
            aria-hidden
            className="h-6 w-1.5 rounded-full bg-gradient-to-b from-primary to-primary/30"
          />
          Featured Categories
        </h2>

        <div className="hidden items-center gap-5 lg:flex">
          <nav
            aria-label="Featured category shortcuts"
            className="flex items-center gap-4 text-xs font-medium text-muted-foreground"
          >
            {visibleCategories.slice(0, 4).map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="transition-colors hover:text-primary"
              >
                {category.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Scroll categories left"
              onClick={() => scrollByPage(-1)}
              disabled={!canScrollLeft}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll categories right"
              onClick={() => scrollByPage(1)}
              disabled={!canScrollRight}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </Reveal>

      <StaggerGroup
        ref={scrollerRef}
        className="-my-6 flex snap-x snap-mandatory gap-3 overflow-x-auto py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {visibleCategories.map((category, index) => {
          const Icon = categoryIcons[category.slug] ?? Package;
          const tone = categoryTones[index % categoryTones.length];

          return (
            <StaggerItem
              key={category.id}
              className="flex flex-none snap-start basis-[calc((100%_-_0.75rem)/2)] sm:basis-[calc((100%_-_1.5rem)/3)] lg:basis-[calc((100%_-_2.25rem)/4)]"
            >
              <Link
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="group flex h-full w-full flex-col items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-5 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card"
              >
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-full ring-1 ring-inset ring-black/5 transition-transform duration-300 group-hover:scale-110 dark:ring-white/10",
                    tone,
                  )}
                >
                  <Icon className="size-6" strokeWidth={1.75} />
                </span>

                <span className="min-w-0">
                  <span className="block truncate font-heading text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                    {category.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {category.product_count}{" "}
                    {category.product_count === 1 ? "item" : "items"}
                  </span>
                </span>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
