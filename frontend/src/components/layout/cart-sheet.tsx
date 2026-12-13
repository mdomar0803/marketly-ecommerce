"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/format";
import type { CartItem } from "@/lib/types/cart";

type PendingAction = "increase" | "decrease" | "remove" | null;

function CartSheetLine({ item }: { item: CartItem }) {
  const { increaseItem, decreaseItem, removeItem } = useCart();
  const [pending, setPending] = useState<PendingAction>(null);

  const run = async (action: PendingAction, task: () => Promise<void>) => {
    if (pending) return;
    setPending(action);
    try {
      await task();
    } finally {
      setPending(null);
    }
  };

  return (
    <li className="flex items-start gap-3 px-6 py-3.5">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-heading text-sm font-bold text-primary ring-1 ring-primary/15">
        {item.product_title.charAt(0).toUpperCase()}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="truncate text-sm font-semibold text-foreground">
            {item.product_title}
          </p>
          <p className="shrink-0 font-heading text-sm font-bold text-foreground">
            {formatCurrency(item.total)}
          </p>
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {formatCurrency(item.price)} each
        </p>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center rounded-lg border border-border bg-background">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-r-none"
              onClick={() =>
                void run("decrease", () => decreaseItem(item.product_id))
              }
              disabled={pending !== null || item.quantity <= 1}
              aria-label={`Decrease quantity of ${item.product_title}`}
            >
              {pending === "decrease" ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Minus className="size-3" />
              )}
            </Button>
            <span className="w-7 text-center text-xs font-semibold text-foreground">
              {item.quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-l-none"
              onClick={() =>
                void run("increase", () => increaseItem(item.product_id))
              }
              disabled={pending !== null}
              aria-label={`Increase quantity of ${item.product_title}`}
            >
              {pending === "increase" ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Plus className="size-3" />
              )}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => void run("remove", () => removeItem(item.id))}
            disabled={pending !== null}
            aria-label={`Remove ${item.product_title} from cart`}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-50"
          >
            {pending === "remove" ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Trash2 className="size-3" />
            )}
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export default function CartSheet() {
  const { user, isLoading: authLoading } = useAuth();
  const { cart, itemCount, isLoading, error, clearError } = useCart();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={
            itemCount > 0
              ? `Open cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`
              : "Open cart"
          }
          className="relative flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ShoppingCart className="size-5" />
          {itemCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground shadow-sm shadow-primary/30">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          )}
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <div className="border-b border-border bg-muted/30 px-6 py-5 pr-14">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <ShoppingCart className="size-5 text-primary" />
              Your cart
            </SheetTitle>
            <SheetDescription>
              {user
                ? itemCount > 0
                  ? `${itemCount} item${itemCount === 1 ? "" : "s"} · ${formatCurrency(cart?.total_price ?? 0)}`
                  : "Nothing in here yet."
                : "Sign in to see the items you saved."}
            </SheetDescription>
          </SheetHeader>
        </div>

        {user && error && (
          <div className="mx-6 mt-4 flex items-start justify-between gap-3 rounded-lg border border-destructive/20 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              aria-label="Dismiss cart message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )}

        {authLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : !user ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ShoppingBag className="size-7" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-foreground">
                Sign in to view your cart
              </p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                Your cart is saved to your account so it follows you across
                devices.
              </p>
            </div>
            <Button asChild onClick={close}>
              <Link href="/login">
                Sign in
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ShoppingBag className="size-7" />
            </span>
            <div>
              <p className="font-heading text-base font-bold text-foreground">
                Your cart is empty
              </p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                Add products from the shop and they will show up here.
              </p>
            </div>
            <Button asChild onClick={close}>
              <Link href="/shop">
                Browse products
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto">
              {cart.items.map((item) => (
                <CartSheetLine key={item.id} item={item} />
              ))}
            </ul>

            <div className="space-y-3 border-t border-border bg-card p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-heading text-base font-bold text-foreground">
                  {formatCurrency(cart.total_price)}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Delivery is calculated at checkout based on your address.
              </p>
              <Button className="w-full" asChild onClick={close}>
                <Link href="/cart">
                  View cart
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                variant="outline"
                className="w-full"
                asChild
                onClick={close}
              >
                <Link href="/shop">Continue shopping</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
