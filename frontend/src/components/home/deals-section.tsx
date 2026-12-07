import Link from "next/link";
import Image from "next/image";

import { Product } from "@/lib/types/product";
import { getMediaUrl } from "@/lib/media";

export async function DealsSection() {
  const deals: Product[] = [];

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl">Deals Of The Day</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {deals.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg dark:hover:shadow-primary/5"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-muted/60 dark:bg-muted/40">
              <Image
                src={getMediaUrl(product.image_url) ?? "/placeholder.svg"}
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
              <p className="text-xs text-muted-foreground">
                By <span className="text-foreground">{product.slug}</span>
              </p>
              <div className="mt-auto flex items-baseline gap-2 pt-2">
                <span className="font-heading text-lg font-bold text-primary">
                  {product.price}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
