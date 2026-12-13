"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Loader2,
  MapPin,
  Minus,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { formatCurrency } from "@/lib/format";
import type { CartItem } from "@/lib/types/cart";
import { useAccountAddresses } from "@/lib/use-account-data";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

function QuantityStepper({
  quantity,
  disabled,
  onDecrease,
  onIncrease,
}: {
  quantity: number;
  disabled: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="flex items-center rounded-lg border border-border bg-background">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-r-none"
        onClick={onDecrease}
        disabled={disabled || quantity <= 1}
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" />
      </Button>
      <span className="w-9 text-center text-sm font-semibold text-foreground">
        {quantity}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-l-none"
        onClick={onIncrease}
        disabled={disabled}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}

function CartLineItem({ item }: { item: CartItem }) {
  const { increaseItem, decreaseItem, removeItem } = useCart();
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await action();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <li className="flex gap-4 px-4 py-4 sm:px-5">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-heading text-lg font-bold text-primary ring-1 ring-primary/15">
        {item.product_title.charAt(0).toUpperCase()}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-heading text-sm font-bold leading-snug text-foreground">
              {item.product_title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatCurrency(item.price)} each
            </p>
          </div>
          <p className="shrink-0 font-heading text-sm font-bold text-foreground">
            {formatCurrency(item.total)}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <QuantityStepper
            quantity={item.quantity}
            disabled={isBusy}
            onDecrease={() =>
              void run(() => decreaseItem(item.product_id))
            }
            onIncrease={() =>
              void run(() => increaseItem(item.product_id))
            }
          />

          <button
            type="button"
            onClick={() => void run(() => removeItem(item.id))}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-50"
          >
            {isBusy ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

function CartSkeleton() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex gap-4 px-5 py-4">
          <div className="size-14 animate-pulse rounded-xl bg-muted" />
          <div className="flex-1 space-y-2.5 py-1">
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <span className="flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary ring-1 ring-primary/15">
        <ShoppingBag className="size-9" />
      </span>
      <div>
        <h2 className="font-heading text-xl font-bold text-foreground">
          Your cart is empty
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Browse the shop, add a few essentials, and come back here to review
          everything before checkout.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/shop">
            Browse products
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/account/orders">View my orders</Link>
        </Button>
      </div>
    </div>
  );
}

export function CartView() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    cart,
    itemCount,
    isLoading,
    error,
    clearCart,
    refreshCart,
    clearError,
  } = useCart();
  const { addresses, isLoading: addressesLoading } = useAccountAddresses();
  const router = useRouter();
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Loading your cart…</p>
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];
  const totalPrice = cart?.total_price ?? 0;
  const showSummary = !isLoading && items.length > 0;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshCart();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleClear = async () => {
    setIsClearing(true);
    try {
      await clearCart();
      setConfirmingClear(false);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="container py-6 lg:py-10">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <span aria-hidden>/</span>
        <span className="text-foreground">Shopping cart</span>
      </nav>

      <Reveal className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Your bag
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Shopping cart
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isLoading
              ? "Loading your saved items…"
              : itemCount > 0
                ? `${itemCount} item${itemCount === 1 ? "" : "s"} ready for checkout.`
                : "Your saved items will appear here."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing || isLoading}
          >
            {isRefreshing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Refresh
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/shop">
              <ShoppingBag className="size-4" />
              Continue shopping
            </Link>
          </Button>
        </div>
      </Reveal>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            aria-label="Dismiss cart message"
            className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <Reveal
        delay={0.08}
        className={cn(
          "mt-6 grid gap-6 lg:items-start",
          showSummary && "lg:grid-cols-[minmax(0,1fr)_360px]",
        )}
      >
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-base font-bold text-foreground">
                Cart items
              </h2>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                {items.length}
              </span>
            </div>

            {items.length > 0 &&
              (confirmingClear ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Remove all?
                  </span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => void handleClear()}
                    disabled={isClearing}
                  >
                    {isClearing && (
                      <Loader2 className="size-3.5 animate-spin" />
                    )}
                    Clear
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmingClear(false)}
                    disabled={isClearing}
                  >
                    Keep
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setConfirmingClear(true)}
                >
                  Clear cart
                </Button>
              ))}
          </div>

          {isLoading ? (
            <CartSkeleton />
          ) : items.length === 0 ? (
            <EmptyCart />
          ) : (
            <>
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <CartLineItem key={item.id} item={item} />
                ))}
              </ul>
              <div className="flex items-start gap-2 border-t border-border bg-muted/30 px-5 py-3 text-[11px] leading-relaxed text-muted-foreground">
                <Package className="mt-0.5 size-3.5 shrink-0 text-primary" />
                Prices are saved with each cart item. If a price changes before
                checkout, the API will ask you to review the cart.
              </div>
            </>
          )}
        </section>

        {showSummary && (
          <aside className="space-y-4 lg:sticky lg:top-36">
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-heading text-base font-bold text-foreground">
                  Order summary
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Review totals before you pay.
                </p>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">
                    Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </span>
                  <span className="font-heading text-sm font-bold text-foreground">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="text-xs font-medium text-muted-foreground">
                    Calculated at checkout
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between gap-3">
                  <span className="font-heading text-sm font-bold text-foreground">
                    Total
                  </span>
                  <span className="font-heading text-xl font-bold text-primary">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>

                {addressesLoading ? (
                  <Button className="mt-1 w-full" disabled>
                    <Loader2 className="size-4 animate-spin" />
                    Checking addresses…
                  </Button>
                ) : addresses.length > 0 ? (
                  <Button asChild className="mt-1 w-full">
                    <Link href="/checkout">
                      Proceed to checkout
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline" className="mt-1 w-full">
                    <Link href="/account/addresses">
                      <MapPin className="size-4" />
                      Add a delivery address
                    </Link>
                  </Button>
                )}

                <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                  {addressesLoading
                    ? "Loading your saved delivery addresses…"
                    : addresses.length > 0
                      ? "Review your address and payment on the next step."
                      : "Add a saved address before proceeding to checkout."}
                </p>
              </div>

              <div className="space-y-2.5 border-t border-border bg-muted/30 p-5">
                {[
                  {
                    icon: ShieldCheck,
                    title: "Account-protected",
                    copy: "Your cart follows your signed-in session.",
                  },
                  {
                    icon: Truck,
                    title: "Address-based delivery",
                    copy: "Choose a saved address at checkout.",
                  },
                  {
                    icon: RotateCcw,
                    title: "Flexible orders",
                    copy: "Cancel pending orders from your account.",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="flex items-start gap-2.5">
                      <Icon className="mt-0.5 size-3.5 shrink-0 text-primary" />
                      <div>
                        <p className="text-[11px] font-semibold text-foreground">
                          {item.title}
                        </p>
                        <p className="text-[10px] leading-relaxed text-muted-foreground">
                          {item.copy}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </Reveal>
    </div>
  );
}
