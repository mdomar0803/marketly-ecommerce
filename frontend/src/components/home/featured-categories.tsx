"use client";

import { useRef } from "react";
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

  const scrollByPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    scroller.scrollBy({
      left: direction * scroller.clientWidth * 0.75,
      behavior: "smooth",
    });
  };

  const visibleCategories = categories.filter(
    (category) => category.product_count > 0,
  );

  if (visibleCategories.length === 0) return null;

  return (
    <section aria-labelledby="featured-categories-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2
          id="featured-categories-heading"
          className="font-heading text-xl font-bold text-foreground sm:text-2xl"
        >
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
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Scroll categories right"
              onClick={() => scrollByPage(1)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {visibleCategories.map((category, index) => {
          const Icon = categoryIcons[category.slug] ?? Package;
          const tone = categoryTones[index % categoryTones.length];

          return (
            <Link
              key={category.id}
              href={`/shop?category=${encodeURIComponent(category.slug)}`}
              className="group flex min-w-[132px] flex-1 snap-start flex-col items-center gap-3 rounded-xl border border-border/70 bg-muted/35 px-4 py-5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-sm"
            >
              <span
                className={cn(
                  "flex size-14 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110",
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
          );
        })}
      </div>
    </section>
  );
}
