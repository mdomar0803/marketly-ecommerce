"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Eye, Loader2, ShoppingCart } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ProductImage } from "@/components/product/product-image";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/format";
import { getMediaUrl } from "@/lib/media";
import type { Product } from "@/lib/types/product";

interface RelatedProductsProps {
  products: Product[] | undefined;
  isLoading: boolean;
  isError: boolean;
}

type AddState = "idle" | "adding" | "added" | "error";

function RelatedProductCard({ item }: { item: Product }) {
  const { user } = useAuth();
  const { addItem, cart } = useCart();
  const router = useRouter();
  const [addState, setAddState] = useState<AddState>("idle");

  const stock = item.stock_quantity ?? 0;
  const inCart =
    cart?.items.find((entry) => entry.product_id === item.id)?.quantity ?? 0;
  const remaining = Math.max(0, stock - inCart);
  const isOutOfStock = stock <= 0;
  const isAtLimit = !isOutOfStock && remaining <= 0;
  const isBusy = addState === "adding";
  const isDisabled = isOutOfStock || isAtLimit || isBusy;

  const handleAdd = async () => {
    if (isDisabled) return;

    if (!user) {
      router.push("/login");
      return;
    }

    setAddState("adding");
    const added = await addItem(item.id, 1);

    if (!added) {
      setAddState("error");
      window.setTimeout(() => setAddState("idle"), 2200);
      return;
    }

    setAddState("added");
    window.setTimeout(() => setAddState("idle"), 1600);
  };

  return (
    <Card className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card">
      <div className="relative aspect-square w-full overflow-hidden bg-muted/20">
        <ProductImage
          src={getMediaUrl(item.image_url)}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
          {isOutOfStock ? (
            <Badge variant="default" className="text-[10px] font-semibold">
              Out of Stock
            </Badge>
          ) : (
            item.categories?.[0] && (
              <Badge
                variant="secondary"
                className="text-[10px] bg-background/80 backdrop-blur-xs"
              >
                {item.categories[0].name}
              </Badge>
            )
          )}
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-10">
          <Button
            variant="secondary"
            size="icon"
            asChild
            className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-xs shadow-xs hover:bg-background"
          >
            <Link href={`/products/${item.slug}`}>
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span className="sr-only">View Details</span>
            </Link>
          </Button>
        </div>
      </div>

      <CardContent className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <Link href={`/products/${item.slug}`}>
            <h3 className="font-semibold text-foreground line-clamp-1 hover:text-primary transition-colors text-base">
              {item.title}
            </h3>
          </Link>
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <span className="text-lg font-bold text-primary">
            {formatCurrency(item.price)}
          </span>
          {remaining > 0 && remaining <= 5 && (
            <span className="text-[11px] text-amber-600 font-medium">
              Only {remaining} left
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          disabled={isDisabled}
          onClick={() => void handleAdd()}
          className="w-full gap-2 font-medium"
          size="sm"
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : isAtLimit ? (
            "In cart"
          ) : addState === "adding" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Adding…
            </>
          ) : addState === "added" ? (
            <>
              <Check className="h-4 w-4" />
              Added
            </>
          ) : addState === "error" ? (
            "Retry"
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="container my-16 sm:my-24">
      <Reveal className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Related Products
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            You might also like these products from the same category
          </p>
        </div>
        <Button variant="outline" asChild className="hidden sm:flex">
          <Link href="/shop">View All</Link>
        </Button>
      </Reveal>

      <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {products.map((item) => (
          <StaggerItem key={item.id} className="h-full">
            <RelatedProductCard item={item} />
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}