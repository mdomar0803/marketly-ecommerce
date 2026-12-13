"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductImage } from "@/components/product/product-image";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { formatCurrency } from "@/lib/format";
import { getMediaUrl } from "@/lib/media";
import { getCategoryLabel, getDiscountPercent } from "@/lib/product";
import type { Product } from "@/lib/types/product";

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function useDealCountdown() {
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const endOfDay = new Date(now);
      endOfDay.setHours(24, 0, 0, 0);
      setRemainingMs(Math.max(0, endOfDay.getTime() - now.getTime()));
    };

    update();
    const timer = window.setInterval(update, 1000);

    return () => window.clearInterval(timer);
  }, []);

  if (remainingMs === null) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00" };
  }

  const totalSeconds = Math.floor(remainingMs / 1000);

  return {
    days: pad(Math.floor(totalSeconds / 86400)),
    hours: pad(Math.floor((totalSeconds % 86400) / 3600)),
    minutes: pad(Math.floor((totalSeconds % 3600) / 60)),
    seconds: pad(totalSeconds % 60),
  };
}

function Countdown() {
  const countdown = useDealCountdown();
  const units = [
    { label: "Days", value: countdown.days },
    { label: "Hours", value: countdown.hours },
    { label: "Mins", value: countdown.minutes },
    { label: "Secs", value: countdown.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-1 rounded-lg bg-card/95 px-2 py-2 text-center shadow-soft ring-1 ring-border/60 backdrop-blur">
      {units.map((unit) => (
        <div key={unit.label}>
          <p className="font-heading text-sm font-bold tabular-nums text-foreground">
            {unit.value}
          </p>
          <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
            {unit.label}
          </p>
        </div>
      ))}
    </div>
  );
}

export function DealsOfTheDay({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="deals-of-the-day-heading">
      <Reveal className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2
            id="deals-of-the-day-heading"
            className="flex items-center gap-3 font-heading text-xl font-bold text-foreground sm:text-2xl"
          >
            <span
              aria-hidden
              className="h-6 w-1.5 rounded-full bg-gradient-to-b from-sale to-sale/30"
            />
            Deals Of The Day
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Limited-time prices on products worth grabbing.
          </p>
        </div>
        <Link
          href="/shop"
          className="shrink-0 text-sm font-semibold text-primary hover:underline"
        >
          Shop all
        </Link>
      </Reveal>

      <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => {
          const discount = getDiscountPercent(
            product.price,
            product.original_price,
          );
          const categoryLabel = getCategoryLabel(product);

          return (
            <StaggerItem key={product.id} className="h-full">
              <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden bg-muted/60 dark:bg-muted/40">
                <Link href={`/products/${product.slug}`} className="block h-full">
                  <ProductImage
                    src={getMediaUrl(product.image_url)}
                    alt={product.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>

                {discount !== null && (
                  <span className="absolute left-3 top-3 rounded-md bg-sale px-2 py-1 font-heading text-[11px] font-bold text-white shadow-sm">
                    -{discount}%
                  </span>
                )}

                <div className="absolute inset-x-3 bottom-3">
                  <Countdown />
                </div>
              </div>

              <div className="p-4">
                {categoryLabel && (
                  <span className="truncate text-[11px] font-medium uppercase tracking-wide text-primary">
                    {categoryLabel}
                  </span>
                )}

                <Link href={`/products/${product.slug}`}>
                  <h3 className="mt-1 line-clamp-2 font-heading text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary">
                    {product.title}
                  </h3>
                </Link>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-base font-bold text-primary">
                      {formatCurrency(product.price)}
                    </span>
                    {discount !== null && product.original_price && (
                      <span className="text-xs text-muted-foreground line-through">
                        {formatCurrency(product.original_price)}
                      </span>
                    )}
                  </div>

                  <AddToCartButton product={product} variant="icon" />
                </div>
              </div>
            </article>
          </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
