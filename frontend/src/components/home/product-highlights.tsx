import Link from "next/link";

import { ProductImage } from "@/components/product/product-image";
import { Rating } from "@/components/product/rating";
import { Reveal } from "@/components/motion/reveal";
import { formatCurrency } from "@/lib/format";
import { getMediaUrl } from "@/lib/media";
import { getDiscountPercent } from "@/lib/product";
import type { HomePageData } from "@/lib/types/home";
import type { Product } from "@/lib/types/product";

function CompactProduct({ product }: { product: Product }) {
  const discount = getDiscountPercent(product.price, product.original_price);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex gap-3 py-3 first:pt-0 last:pb-0"
    >
      <div className="relative size-[72px] shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted/60 dark:bg-muted/40">
        <ProductImage
          src={getMediaUrl(product.image_url)}
          alt={product.title}
          fill
          sizes="72px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <h4 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
          {product.title}
        </h4>
        <Rating
          value={product.rating}
          count={product.review_count}
          className="mt-1"
        />
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-heading text-sm font-bold text-primary">
            {formatCurrency(product.price)}
          </span>
          {discount !== null && product.original_price && (
            <span className="text-[11px] text-muted-foreground line-through">
              {formatCurrency(product.original_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductHighlights({ data }: { data: HomePageData }) {
  const groups = [
    { title: "Top Selling", products: data.top_selling },
    { title: "Trending Products", products: data.trending_products },
    { title: "Recently Added", products: data.recently_added },
    { title: "Top Rated", products: data.top_rated },
  ].filter((group) => group.products.length > 0);

  if (groups.length === 0) return null;

  return (
    <section aria-label="Product highlights">
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
        {groups.map((group, index) => (
          <Reveal key={group.title} delay={index * 0.08}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
                <span
                  aria-hidden
                  className="h-4 w-1 rounded-full bg-primary"
                />
                {group.title}
              </h3>
              <Link
                href="/shop"
                className="text-[11px] font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                View all
              </Link>
            </div>

            <div className="flex flex-col divide-y divide-border/70">
              {group.products.map((product) => (
                <CompactProduct key={product.id} product={product} />
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
