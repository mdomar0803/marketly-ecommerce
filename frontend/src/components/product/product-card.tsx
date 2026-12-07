"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { getMediaUrl } from "@/lib/media";
import { formatCurrency } from "@/lib/format";
import { Product } from "@/lib/types/product";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";

interface ProductCardProps {
  product: Product;
}

type AddState = "idle" | "adding" | "added" | "error";

export function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { addItem, cart } = useCart();
  const router = useRouter();
  const [addState, setAddState] = useState<AddState>("idle");

  const stock = product.stock_quantity ?? 0;
  const inCart =
    cart?.items.find((item) => item.product_id === product.id)?.quantity ?? 0;
  const remaining = Math.max(0, stock - inCart);
  const isOutOfStock = stock <= 0;
  const isAtLimit = !isOutOfStock && remaining <= 0;
  const isBusy = addState === "adding";
  const isDisabled = isOutOfStock || isAtLimit || isBusy;

  const handleAdd = async () => {
    if (isOutOfStock || isAtLimit || isBusy) return;

    if (!user) {
      router.push("/login");
      return;
    }

    setAddState("adding");
    const added = await addItem(product.id, 1);

    if (!added) {
      setAddState("error");
      window.setTimeout(() => setAddState("idle"), 2200);
      return;
    }

    setAddState("added");
    window.setTimeout(() => setAddState("idle"), 1600);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg dark:hover:shadow-primary/5",
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-muted/60 dark:bg-muted/40">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full"
        >
          <Image
            src={getMediaUrl(product.image_url) ?? "/placeholder.svg"}
            alt={product.title || "Product Image"}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs font-medium text-primary">
          {product.categories?.map((cat) => cat.name).join(", ")}
        </span>

        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 font-heading text-sm font-bold leading-snug text-foreground transition-colors hover:text-primary">
            {product.title}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-base font-bold text-primary">
              {formatCurrency(product.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleAdd()}
            disabled={isDisabled}
            aria-label={
              isOutOfStock
                ? `${product.title} is out of stock`
                : isAtLimit
                  ? `${product.title} is already at the maximum available quantity`
                  : `Add ${product.title} to cart`
            }
            className={cn(
              "flex min-w-20 cursor-pointer items-center justify-center gap-1 rounded-md border px-3 py-2 text-xs font-heading font-bold transition-colors",
              addState === "added"
                ? "border-primary bg-primary/10 text-primary"
                : addState === "error"
                  ? "border-destructive/30 bg-destructive/10 text-destructive"
                  : "border-border text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground",
              isDisabled &&
                "cursor-not-allowed opacity-60 hover:border-border hover:bg-transparent hover:text-foreground",
            )}
          >
            {isOutOfStock ? (
              "Sold out"
            ) : isAtLimit ? (
              "In cart"
            ) : addState === "adding" ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Adding
              </>
            ) : addState === "added" ? (
              <>
                <Check className="size-3.5" />
                Added
              </>
            ) : addState === "error" ? (
              "Retry"
            ) : (
              <>
                <Plus className="size-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
