"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AccountAlert,
  AddressLines,
  StatusPill,
} from "@/components/account/ui";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { checkoutOrder, getAccountOrder } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { orderNumber, orderStatusMeta } from "@/lib/order-status";
import { useAccountAddresses } from "@/lib/use-account-data";
import type { AccountOrder } from "@/lib/types/account";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

function PageLoading({ label }: { label: string }) {
  return (
    <div className="container flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}

function EmptyCheckout() {
  return (
    <div className="container py-16">
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
        <span className="flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary ring-1 ring-primary/15">
          <ShoppingBag className="size-9" />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Your cart is empty
          </h1>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Add a few items to your cart before checking out.
          </p>
        </div>
        <Button asChild>
          <Link href="/shop">
            Browse products
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function CheckoutConfirmation({ order }: { order: AccountOrder }) {
  const meta = orderStatusMeta(order);
  const itemCount = order.orderitems.reduce(
    (count, item) => count + item.quantity,
    0,
  );

  return (
    <div className="container py-10 lg:py-14">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Order confirmed
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your mock payment succeeded and your order is being prepared.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-foreground">
              Order {orderNumber(order.id)}
            </span>
            <StatusPill tone={meta.tone} withDot>
              {meta.label}
            </StatusPill>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">
                Order summary
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Placed {formatDateTime(order.created_at)}
              </p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {itemCount} item{itemCount === 1 ? "" : "s"}
            </span>
          </div>

          <ul className="divide-y divide-border">
            {order.orderitems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-foreground">
                    {item.product?.title ?? "Product"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.quantity} × {formatCurrency(item.price)}
                  </span>
                </span>
                <span className="shrink-0 font-semibold text-foreground">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-3 border-t border-border px-5 py-4">
            <div className="flex items-start gap-3 rounded-lg bg-muted/40 px-3.5 py-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <AddressLines
                address={order.shipping_address}
                className="text-xs"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Payment method</span>
              <span className="font-medium text-foreground">Mock gateway</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-bold text-foreground">
                Total paid
              </span>
              <span className="font-heading text-xl font-bold text-primary">
                {formatCurrency(order.total_price)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild className="flex-1">
            <Link href="/account/orders">
              View my orders
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CheckoutView() {
  const { user, isLoading: authLoading } = useAuth();
  const {
    cart,
    itemCount,
    isLoading: cartLoading,
    refreshCart,
  } = useCart();
  const {
    addresses,
    isLoading: addressesLoading,
    error: addressesError,
  } = useAccountAddresses();
  const router = useRouter();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null,
  );
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<AccountOrder | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  const items = cart?.items ?? [];
  const totalPrice = cart?.total_price ?? 0;
  // Default to the first saved address until the shopper picks another one.
  const activeAddressId = selectedAddressId ?? addresses[0]?.id ?? null;

  const handlePlaceOrder = async () => {
    if (!activeAddressId) {
      setServerError("Select a delivery address to place your order.");
      return;
    }

    setServerError(null);
    setIsPlacing(true);

    try {
      const order = await checkoutOrder({
        shipping_address_id: activeAddressId,
        gateway: "mock",
        simulate_success: simulateFailure ? false : undefined,
      });

      // Re-read the persisted order so the confirmation reflects the API.
      const confirmed = await getAccountOrder(order.id).catch(() => order);
      await refreshCart();
      setPlacedOrder(confirmed);
      toast.success("Order placed successfully!");
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          "We could not place your order. Your cart has been left unchanged.",
        ),
      );
    } finally {
      setIsPlacing(false);
    }
  };

  if (authLoading || !user) {
    return <PageLoading label="Preparing your checkout…" />;
  }

  if (placedOrder) {
    return <CheckoutConfirmation order={placedOrder} />;
  }

  if (cartLoading) {
    return <PageLoading label="Loading your cart…" />;
  }

  if (items.length === 0) {
    return <EmptyCheckout />;
  }

  const canPlaceOrder = Boolean(activeAddressId) && !isPlacing;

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
        <Link href="/cart" className="transition-colors hover:text-primary">
          Cart
        </Link>
        <span aria-hidden>/</span>
        <span className="text-foreground">Checkout</span>
      </nav>

      <Reveal className="mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Secure checkout
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a delivery address and review your order before paying.
        </p>
      </Reveal>

      {serverError && (
        <AccountAlert tone="error" className="mt-5">
          {serverError}
        </AccountAlert>
      )}

      <Reveal
        delay={0.08}
        className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
      >
        <div className="space-y-6">
          {/* Delivery address */}
          <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MapPin className="size-4" />
                </span>
                <h2 className="font-heading text-base font-bold text-foreground">
                  Delivery address
                </h2>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/account/addresses">Manage addresses</Link>
              </Button>
            </div>

            <div className="p-5">
              {addressesLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-24 animate-pulse rounded-xl bg-muted"
                    />
                  ))}
                </div>
              ) : addressesError ? (
                <AccountAlert tone="error">{addressesError}</AccountAlert>
              ) : addresses.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-5 py-8 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <MapPin className="size-6" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold text-foreground">
                      No saved address yet
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      Add a delivery address to finish your order.
                    </p>
                  </div>
                  <Button asChild size="sm">
                    <Link href="/account/addresses">
                      <MapPin className="size-4" />
                      Add an address
                    </Link>
                  </Button>
                </div>
              ) : (
                <fieldset>
                  <legend className="sr-only">Saved delivery addresses</legend>
                  <div className="grid gap-3">
                    {addresses.map((address) => {
                      const active = address.id === activeAddressId;

                      return (
                        <label
                          key={address.id}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                            active
                              ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                              : "border-border hover:border-primary/40 hover:bg-muted/40",
                          )}
                        >
                          <input
                            type="radio"
                            name="shipping-address"
                            value={address.id}
                            checked={active}
                            onChange={() => setSelectedAddressId(address.id)}
                            className="mt-1 size-4 accent-primary"
                          />
                          <AddressLines
                            address={address}
                            className="min-w-0 flex-1 text-sm"
                          />
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}
            </div>
          </section>

          {/* Items */}
          <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Package className="size-4" />
                </span>
                <h2 className="font-heading text-base font-bold text-foreground">
                  Order items
                </h2>
              </div>
              <Link
                href="/cart"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Edit cart
              </Link>
            </div>

            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">
                      {item.product_title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.quantity} × {formatCurrency(item.price)}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold text-foreground">
                    {formatCurrency(item.total)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Payment */}
          <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CreditCard className="size-4" />
              </span>
              <h2 className="font-heading text-base font-bold text-foreground">
                Payment
              </h2>
            </div>

            <div className="space-y-3 p-5">
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-primary bg-primary/5 p-4 ring-1 ring-primary/20">
                <input
                  type="radio"
                  name="payment-gateway"
                  checked
                  readOnly
                  className="mt-1 size-4 accent-primary"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                    <Lock className="size-3.5 text-primary" />
                    Mock gateway
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                      Test mode
                    </span>
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    No real money moves. Your order is confirmed immediately so
                    you can test the full flow.
                  </span>
                </span>
              </label>

              <label className="flex cursor-not-allowed items-start gap-3 rounded-xl border border-border p-4 opacity-60">
                <input
                  type="radio"
                  name="payment-gateway"
                  disabled
                  className="mt-1 size-4"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                    <CreditCard className="size-3.5 text-muted-foreground" />
                    Razorpay
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    Coming soon — the server does not implement this gateway yet.
                  </span>
                </span>
              </label>

              <label className="flex items-center gap-2 border-t border-border pt-3 text-xs font-medium text-muted-foreground">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(event) =>
                    setSimulateFailure(event.target.checked)
                  }
                  className="size-4 accent-primary"
                />
                Simulate a failed payment (testing only)
              </label>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="space-y-4 lg:sticky lg:top-36">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-heading text-base font-bold text-foreground">
                Order total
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
                  Calculated at delivery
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

              <Button
                className="mt-1 w-full"
                onClick={() => void handlePlaceOrder()}
                disabled={!canPlaceOrder}
              >
                {isPlacing ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Placing order…
                  </>
                ) : (
                  <>
                    Place order
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>

              {!activeAddressId && !addressesLoading && (
                <p className="text-center text-[11px] leading-relaxed text-warning">
                  Add a delivery address to enable checkout.
                </p>
              )}

              <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                Your cart is cleared once the order is placed. Payments are
                simulated in test mode.
              </p>
            </div>

            <div className="space-y-2.5 border-t border-border bg-muted/30 p-5">
              {[
                {
                  icon: ShieldCheck,
                  title: "Account-protected",
                  copy: "Orders and addresses stay tied to your session.",
                },
                {
                  icon: Truck,
                  title: "Address-based delivery",
                  copy: "We ship to the address you select above.",
                },
                {
                  icon: CheckCircle2,
                  title: "Cancel while pending",
                  copy: "Cancel from your account before it ships.",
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
      </Reveal>
    </div>
  );
}