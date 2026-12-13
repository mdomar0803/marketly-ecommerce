"use client";

import Link from "next/link";

import { getMediaUrl } from "@/lib/media";
import { formatCurrency } from "@/lib/format";
import { getCategoryLabel, getDiscountPercent } from "@/lib/product";
import { Product } from "@/lib/types/product";
import { ProductImage } from "@/components/product/product-image";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { Rating } from "@/components/product/rating";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const discount = getDiscountPercent(product.price, product.original_price);
  const categoryLabel = getCategoryLabel(product);
  const hasRating = (product.rating ?? 0) > 0 || (product.review_count ?? 0) > 0;
  const isOutOfStock = (product.stock_quantity ?? 0) <= 0;

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card">
      <div className="relative aspect-square overflow-hidden bg-muted/60 dark:bg-muted/40">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
        >
          <ProductImage
            src={getMediaUrl(product.image_url)}
            alt={product.title || "Product Image"}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {discount !== null && (
          <span className="absolute left-3 top-3 rounded-md bg-gradient-to-r from-sale to-sale/85 px-2 py-1 font-heading text-[11px] font-bold text-white shadow-sm shadow-sale/30">
            -{discount}%
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute right-3 top-3 rounded-md bg-background/90 px-2 py-1 text-[11px] font-semibold text-muted-foreground shadow-sm backdrop-blur">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        {categoryLabel && (
          <span className="truncate text-[11px] font-medium uppercase tracking-wide text-primary">
            {categoryLabel}
          </span>
        )}

        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 font-heading text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary">
            {product.title}
          </h3>
        </Link>

        {(hasRating || product.brand) && (
          <div className="flex items-center justify-between gap-2">
            {hasRating ? (
              <Rating value={product.rating} count={product.review_count} />
            ) : (
              <span />
            )}
            {product.brand && (
              <span className="truncate text-[11px] text-muted-foreground">
                By {product.brand}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex min-w-0 flex-col">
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
          </div>

          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
