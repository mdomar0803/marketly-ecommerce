"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AccountAlert,
  AccountEmptyState,
  AccountListSkeleton,
  AccountPageHeader,
  AccountSection,
  AccountStatCard,
  OrderStatusPill,
  ShippingAddressCard,
  StatusPill,
} from "@/components/account/ui";
import { OrderTimeline } from "@/components/account/order-timeline";
import { useAuth } from "@/context/auth-context";
import { formatCurrency, formatDateTime, initials } from "@/lib/format";
import {
  isActiveOrder,
  orderItemCount,
  orderNumber,
} from "@/lib/order-status";
import {
  useAccountAddresses,
  useAccountOrders,
} from "@/lib/use-account-data";

export function AccountOverview() {
  const { user } = useAuth();
  const {
    orders,
    isLoading: ordersLoading,
    error: ordersError,
    reload: reloadOrders,
  } = useAccountOrders();
  const {
    addresses,
    isLoading: addressesLoading,
    error: addressesError,
    reload: reloadAddresses,
  } = useAccountAddresses();

  const firstName = user?.name?.split(" ")[0] ?? "there";
  const activeOrders = orders.filter(isActiveOrder);
  const deliveredOrders = orders.filter(
    (order) => order.shipping_status?.status === "delivered",
  );
  const totalSpent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total_price, 0);

  const latestOrder = orders[0] ?? null;
  const recentOrders = orders.slice(0, 3);
  const primaryAddress = addresses[0] ?? null;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/12 via-card to-card p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 size-52 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary ring-1 ring-primary/20">
              <Sparkles className="size-3" />
              My account
            </span>
            <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {firstName}.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Everything about your Tanimshut orders, deliveries, and account
              lives here — no digging required.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild>
                <Link href="/account/orders">
                  <Package className="size-4" />
                  View my orders
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/shop">
                  <ShoppingBag className="size-4" />
                  Continue shopping
                </Link>
              </Button>
            </div>
          </div>

          <div className="w-full max-w-xs rounded-xl border border-border bg-card/80 p-4 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-1 ring-primary/20">
                {initials(user?.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user?.name ?? "Tanimshut customer"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {user?.email ?? "Signed in"}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <StatusPill
                tone={user?.is_verified ? "success" : "warning"}
                withDot
              >
                {user?.is_verified ? "Verified" : "Unverified"}
              </StatusPill>
              {user?.is_admin && <StatusPill tone="info">Admin</StatusPill>}
            </div>

            <div className="mt-3 border-t border-border pt-3">
              {latestOrder ? (
                <Link
                  href="/account/orders"
                  className="group flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-foreground">
                      {orderNumber(latestOrder.id)}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      Latest order · {formatDateTime(latestOrder.created_at)}
                    </p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No orders yet — your first receipt will appear here.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <AccountPageHeader
        eyebrow="Overview"
        title="Your activity at a glance"
        description="A live summary built from your orders and saved delivery addresses."
      />

      {ordersError && (
        <AccountAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{ordersError}</span>
            <button
              type="button"
              onClick={() => void reloadOrders()}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </AccountAlert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AccountStatCard
          label="Total orders"
          value={String(orders.length)}
          hint="All time"
          icon={Package}
          tone="primary"
          isLoading={ordersLoading}
        />
        <AccountStatCard
          label="In progress"
          value={String(activeOrders.length)}
          hint="Pending, processing or shipped"
          icon={Truck}
          tone="blue"
          isLoading={ordersLoading}
        />
        <AccountStatCard
          label="Delivered"
          value={String(deliveredOrders.length)}
          hint="Completed deliveries"
          icon={CheckCircle2}
          tone="amber"
          isLoading={ordersLoading}
        />
        <AccountStatCard
          label="Total spent"
          value={formatCurrency(totalSpent)}
          hint="Excluding cancelled orders"
          icon={Wallet}
          tone="violet"
          isLoading={ordersLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <AccountSection
          className="lg:col-span-2"
          title="Recent orders"
          description="The three most recent purchases on your account."
          icon={Package}
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/account/orders">
                View all
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          }
          bodyClassName="p-0"
        >
          {ordersLoading ? (
            <AccountListSkeleton rows={3} />
          ) : recentOrders.length === 0 ? (
            <AccountEmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Browse the shop and your orders will show up here."
              action={
                <Button size="sm" asChild>
                  <Link href="/shop">
                    <ShoppingBag className="size-4" />
                    Start shopping
                  </Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {recentOrders.map((order) => {
                const itemCount = orderItemCount(order);

                return (
                  <li key={order.id}>
                    <Link
                      href="/account/orders"
                      className="group flex flex-wrap items-center gap-3 px-5 py-4 transition-colors hover:bg-muted/40"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
                        <Package className="size-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-heading text-sm font-bold text-foreground">
                          Order {orderNumber(order.id)}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {formatDateTime(order.created_at)} · {itemCount}{" "}
                          {itemCount === 1 ? "item" : "items"}
                        </p>
                      </div>
                      <OrderStatusPill order={order} />
                      <p className="font-heading text-sm font-bold text-foreground">
                        {formatCurrency(order.total_price)}
                      </p>
                      <ChevronRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </AccountSection>

        <AccountSection
          title="Primary address"
          description="Used by default at checkout."
          icon={MapPin}
          action={
            <Button variant="ghost" size="sm" asChild>
              <Link href="/account/addresses">
                Manage
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          }
          bodyClassName="p-0"
        >
          {addressesLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-5 animate-spin text-primary" />
            </div>
          ) : addressesError ? (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-muted-foreground">{addressesError}</p>
              <button
                type="button"
                onClick={() => void reloadAddresses()}
                className="mt-2 text-xs font-semibold text-primary underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : primaryAddress ? (
            <ShippingAddressCard
              address={primaryAddress}
              isDefault
              className="rounded-none border-0 bg-transparent p-5"
            />
          ) : (
            <AccountEmptyState
              icon={MapPin}
              title="No address saved"
              description="Add a delivery address to speed up checkout."
              action={
                <Button size="sm" asChild>
                  <Link href="/account/addresses">Add address</Link>
                </Button>
              }
            />
          )}
        </AccountSection>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <AccountSection
          className="lg:col-span-2"
          title="Delivery tracking"
          description={
            latestOrder
              ? `Live progress for order ${orderNumber(latestOrder.id)}.`
              : "Your most recent order will be tracked here."
          }
          icon={Truck}
          action={
            latestOrder ? (
              <Button variant="outline" size="sm" asChild>
                <Link href="/account/orders">
                  All orders
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            ) : undefined
          }
        >
          {ordersLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="size-5 animate-spin text-primary" />
            </div>
          ) : latestOrder ? (
            <OrderTimeline order={latestOrder} compact />
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Place your first order to start tracking deliveries.
            </p>
          )}
        </AccountSection>

        <AccountSection
          title="Account snapshot"
          description="Quick links and details."
          icon={UserRound}
        >
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="flex min-w-0 items-center gap-2">
                <span className="truncate font-medium text-foreground">
                  {user?.email}
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <StatusPill
                  tone={user?.is_active === false ? "danger" : "success"}
                  withDot
                >
                  {user?.is_active === false ? "Inactive" : "Active"}
                </StatusPill>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Saved addresses</dt>
              <dd className="font-medium text-foreground">
                {addressesLoading ? "—" : addresses.length}
              </dd>
            </div>
          </dl>

          <div className="mt-4 space-y-1 border-t border-border pt-3">
            <Link
              href="/account/profile"
              className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <UserRound className="size-3.5 text-primary" />
                View profile
              </span>
              <ChevronRight className="size-3.5 transition-colors group-hover:text-primary" />
            </Link>
            <Link
              href="/account/security"
              className="group flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 text-primary" />
                Security settings
              </span>
              <ChevronRight className="size-3.5 transition-colors group-hover:text-primary" />
            </Link>
          </div>
        </AccountSection>
      </div>
    </div>
  );
}
