"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Leaf } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { ProductImage } from "@/components/product/product-image";
import { Rating } from "@/components/product/rating";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { formatCurrency } from "@/lib/format";
import { getMediaUrl } from "@/lib/media";
import {
  getCategoryLabel,
  getDiscountPercent,
  getSoldProgress,
} from "@/lib/product";
import type { HomeCategory } from "@/lib/types/home";
import type { Product } from "@/lib/types/product";
import { cn } from "@/lib/utils";

function BestSellCard({ product }: { product: Product }) {
  const discount = getDiscountPercent(product.price, product.original_price);
  const progress = getSoldProgress(product.sold_count, product.stock_quantity);
  const categoryLabel = getCategoryLabel(product);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:border-primary/40 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted/60 dark:bg-muted/40">
        <Link href={`/products/${product.slug}`} className="block h-full">
          <ProductImage
            src={getMediaUrl(product.image_url)}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 50vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {discount !== null && (
          <span className="absolute left-3 top-3 rounded-md bg-primary px-2 py-1 font-heading text-[11px] font-bold text-primary-foreground shadow-sm">
            -{discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {categoryLabel && (
          <span className="truncate text-[11px] font-medium uppercase tracking-wide text-primary">
            {categoryLabel}
          </span>
        )}

        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] font-heading text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary">
            {product.title}
          </h3>
        </Link>

        <Rating value={product.rating} count={product.review_count} />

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

        {progress.sold > 0 ? (
          <div className="mt-1.5 space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-medium text-muted-foreground">
              <span>
                Sold: {progress.sold} / {progress.total}
              </span>
              <span>{progress.percent}%</span>
            </div>
          </div>
        ) : (
          <p className="mt-1 text-[10px] font-medium text-muted-foreground">
            {product.stock_quantity > 0
              ? `${product.stock_quantity} in stock`
              : "Out of stock"}
          </p>
        )}

        <div className="mt-auto pt-3">
          <AddToCartButton product={product} variant="full" />
        </div>
      </div>
    </article>
  );
}

export function DailyBestSells({
  products,
  categories,
}: {
  products: Product[];
  categories: HomeCategory[];
}) {
  const tabs = useMemo(
    () =>
      categories
        .filter((category) => category.product_count > 0)
        .slice(0, 4),
    [categories],
  );
  const [activeCategory, setActiveCategory] = useState("all");

  const visibleProducts = useMemo(() => {
    if (activeCategory === "all") return products.slice(0, 4);

    return products
      .filter((product) =>
        product.categories?.some(
          (category) => category.slug === activeCategory,
        ),
      )
      .slice(0, 4);
  }, [activeCategory, products]);

  if (products.length === 0) return null;

  return (
    <section aria-labelledby="daily-best-sells-heading">
      <Reveal className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2
          id="daily-best-sells-heading"
          className="flex items-center gap-3 font-heading text-xl font-bold text-foreground sm:text-2xl"
        >
          <span
            aria-hidden
            className="h-6 w-1.5 rounded-full bg-gradient-to-b from-primary to-primary/30"
          />
          Daily Best Sells
        </h2>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            aria-pressed={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={cn(
              "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
              activeCategory === "all"
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            All
          </button>
          {tabs.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={activeCategory === category.slug}
              onClick={() => setActiveCategory(category.slug)}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                activeCategory === category.slug
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {category.name}
            </button>
          ))}
        </div>
      </Reveal>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,4fr)]">
        <Reveal
          direction="right"
          className="relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-secondary p-6 text-primary-foreground shadow-card"
        >
          <div className="relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground/70">
              Weekly picks
            </p>
            <h3 className="mt-3 font-heading text-2xl font-bold leading-tight">
              Bring home the best of every category
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
              The products our shoppers keep coming back for.
            </p>
          </div>

          <Button
            asChild
            variant="secondary"
            size="sm"
            className="relative z-10 mt-6 w-fit"
          >
            <Link href="/shop">Shop Now</Link>
          </Button>

          <Leaf
            aria-hidden="true"
            strokeWidth={1}
            className="absolute -bottom-8 -right-6 size-52 rotate-12 text-primary-foreground/15"
          />
        </Reveal>

        {visibleProducts.length === 0 ? (
          <p className="flex items-center justify-center rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
            No best sellers in this category yet.
          </p>
        ) : (
          <StaggerGroup className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {visibleProducts.map((product) => (
              <StaggerItem key={product.id} className="h-full">
                <BestSellCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  );
}
