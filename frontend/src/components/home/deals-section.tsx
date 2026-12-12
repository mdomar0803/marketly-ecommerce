import Link from "next/link";

import { productApi } from "@/redux/services/productApi";
import { makeStore } from "@/redux/store";
import { formatCurrency } from "@/lib/format";
import { getMediaUrl } from "@/lib/media";
import { ProductImage } from "@/components/product/product-image";
import type { Product } from "@/lib/types/product";

export async function DealsSection() {
  const store = makeStore();

  let deals: Product[] = [];

  try {
    const result = await store.dispatch(
      productApi.endpoints.getProducts.initiate({ limit: 8, page: 1 }),
    );

    if (result.data?.items) {
      deals = result.data.items
        .filter((product) => (product.stock_quantity ?? 0) > 0)
        .slice(0, 4);
    }
  } catch {
    deals = [];
  }

  // Nothing to feature yet — show no section rather than an empty placeholder.
  if (deals.length === 0) return null;

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl">Deals Of The Day</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fresh picks from the catalog, ready to ship.
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-primary hover:underline"
        >
          Shop all
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {deals.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg dark:hover:shadow-primary/5"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-muted/60 dark:bg-muted/40">
              <ProductImage
                src={getMediaUrl(product.image_url)}
                alt={product.title}
                fill
                sizes="(max-width: 768px) 100vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <h3 className="line-clamp-2 font-heading text-base font-bold text-foreground group-hover:text-primary">
                {product.title}
              </h3>
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {product.description}
              </p>
              <div className="mt-auto flex items-baseline gap-2 pt-2">
                <span className="font-heading text-lg font-bold text-primary">
                  {formatCurrency(product.price)}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}