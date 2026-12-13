"use client";

import { useMemo, useState } from "react";

import { ProductCard } from "@/components/product/product-card";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import type { HomeCategory } from "@/lib/types/home";
import type { Product } from "@/lib/types/product";
import { cn } from "@/lib/utils";

export function PopularProducts({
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
        .slice(0, 6),
    [categories],
  );
  const [activeCategory, setActiveCategory] = useState("all");

  const visibleProducts = useMemo(() => {
    if (activeCategory === "all") return products.slice(0, 10);

    return products
      .filter((product) =>
        product.categories?.some(
          (category) => category.slug === activeCategory,
        ),
      )
      .slice(0, 10);
  }, [activeCategory, products]);

  return (
    <section aria-labelledby="popular-products-heading">
      <Reveal className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2
          id="popular-products-heading"
          className="flex items-center gap-3 font-heading text-xl font-bold text-foreground sm:text-2xl"
        >
          <span
            aria-hidden
            className="h-6 w-1.5 rounded-full bg-gradient-to-b from-primary to-primary/30"
          />
          Popular Products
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

      {visibleProducts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
          No products in this category yet. Check back soon.
        </p>
      ) : (
        <StaggerGroup className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visibleProducts.map((product) => (
            <StaggerItem key={product.id} className="h-full">
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </section>
  );
}
