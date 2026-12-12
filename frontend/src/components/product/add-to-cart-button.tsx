"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import type { Product } from "@/lib/types/product";
import { cn } from "@/lib/utils";

type AddState = "idle" | "adding" | "added" | "error";

interface AddToCartButtonProps {
  product: Product;
  variant?: "compact" | "full" | "icon";
  className?: string;
}

export function AddToCartButton({
  product,
  variant = "compact",
  className,
}: AddToCartButtonProps) {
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
    if (isDisabled) return;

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

  const label = isOutOfStock
    ? "Sold out"
    : isAtLimit
      ? "In cart"
      : addState === "adding"
        ? "Adding"
        : addState === "added"
          ? "Added"
          : addState === "error"
            ? "Retry"
            : variant === "full"
              ? "Add to cart"
              : "Add";

  return (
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
        "flex cursor-pointer items-center justify-center gap-1.5 rounded-md border font-heading text-xs font-bold transition-colors",
        variant === "icon"
          ? "size-9 shrink-0 p-0"
          : variant === "full"
            ? "w-full px-3 py-2.5"
            : "min-w-[74px] px-3 py-2",
        addState === "added"
          ? "border-primary bg-primary/10 text-primary"
          : addState === "error"
            ? "border-destructive/30 bg-destructive/10 text-destructive"
            : "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
        isDisabled &&
          "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-70 hover:bg-muted",
        className,
      )}
    >
      {isOutOfStock || isAtLimit ? null : isBusy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : addState === "added" ? (
        <Check className="size-3.5" />
      ) : (
        <Plus className="size-3.5" />
      )}
      {variant === "icon" ? (
        <span className="sr-only">{label}</span>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}
