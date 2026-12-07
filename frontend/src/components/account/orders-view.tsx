"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AccountAlert,
  AccountEmptyState,
  AccountListSkeleton,
  AccountPageHeader,
  OrderStatusPill,
} from "@/components/account/ui";
import { OrderDetailSheet } from "@/components/account/order-detail-sheet";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  getOrderLifecycle,
  isActiveOrder,
  orderItemCount,
  orderNumber,
} from "@/lib/order-status";
import { useAccountOrders } from "@/lib/use-account-data";
import { cn } from "@/lib/utils";

type OrderFilter = "all" | "active" | "delivered" | "cancelled";

const FILTERS: { value: OrderFilter; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: "active", label: "Active" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function OrdersView() {
  const { orders, isLoading, isRefreshing, error, reload } = useAccountOrders({
    trackShipping: true,
  });
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: orders.length,
      active: orders.filter(isActiveOrder).length,
      delivered: orders.filter(
        (order) => getOrderLifecycle(order) === "delivered",
      ).length,
      cancelled: orders.filter(
        (order) => getOrderLifecycle(order) === "cancelled",
      ).length,
    }),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "active" && isActiveOrder(order)) ||
        getOrderLifecycle(order) === filter;

      if (!matchesFilter) return false;
      if (!needle) return true;

      return (
        order.id.toLowerCase().includes(needle) ||
        orderNumber(order.id).toLowerCase().includes(needle) ||
        order.orderitems.some((item) =>
          (item.product?.title ?? "").toLowerCase().includes(needle),
        )
      );
    });
  }, [orders, filter, query]);

  const selectedOrder =
    orders.find((order) => order.id === selectedId) ?? null;

  const hasActiveOrders = orders.some(isActiveOrder);

  useEffect(() => {
    if (!hasActiveOrders) return;

    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") {
        void reload();
      }
    };

    // Keep tracking fresh without a manual reload. Pauses while the tab is hidden.
    const interval = window.setInterval(refreshIfVisible, 30000);
    document.addEventListener("visibilitychange", refreshIfVisible);
    window.addEventListener("focus", refreshIfVisible);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshIfVisible);
      window.removeEventListener("focus", refreshIfVisible);
    };
  }, [hasActiveOrders, reload]);

  const handleRefresh = () => {
    setNotice(null);
    void reload();
  };

  const handleCancelled = () => {
    setNotice("Order cancelled. The updated status is shown below.");
    void reload();
  };

  return (
    <div className="space-y-6">
      <AccountPageHeader
        eyebrow="Purchases"
        title="My orders"
        description="Track every order, open the full receipt, and cancel orders before packing starts."
        actions={
          <div className="flex items-center gap-2">
            {hasActiveOrders && (
              <span className="hidden items-center gap-1.5 text-[11px] font-medium text-muted-foreground sm:flex">
                <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                Live · updates every 30s
              </span>
            )}
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              Refresh
            </Button>
          </div>
        }
      />

      {notice && (
        <AccountAlert tone="success">
          <div className="flex items-start justify-between gap-3">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </AccountAlert>
      )}

      {error && (
        <AccountAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </AccountAlert>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-1 overflow-x-auto">
          <div className="flex min-w-max gap-1 px-1">
            {FILTERS.map((item) => {
              const active = filter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[10px] font-bold",
                      active
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {counts[item.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search order or product"
            aria-label="Search orders"
            className="h-10 pl-9 text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <AccountListSkeleton rows={4} />
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card">
          {orders.length === 0 ? (
            <AccountEmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="When you place an order it will show up here with live tracking and receipts."
              action={
                <Button asChild>
                  <Link href="/shop">
                    <ShoppingBag className="size-4" />
                    Start shopping
                  </Link>
                </Button>
              }
            />
          ) : (
            <AccountEmptyState
              icon={Search}
              title="No orders match"
              description="Try a different status filter or search term."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const itemCount = orderItemCount(order);
            const previewItems = order.orderitems.slice(0, 2);
            const hiddenCount = order.orderitems.length - previewItems.length;

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-border px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
                      <Package className="size-5" />
                    </span>
                    <div>
                      <p className="font-heading text-sm font-bold text-foreground">
                        Order {orderNumber(order.id)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatDateTime(order.created_at)} · {itemCount}{" "}
                        {itemCount === 1 ? "item" : "items"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <OrderStatusPill order={order} />
                    <p className="font-heading text-base font-bold text-foreground">
                      {formatCurrency(order.total_price)}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4">
                  <ul className="space-y-1.5">
                    {previewItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="truncate text-foreground">
                          {item.product?.title ?? "Product no longer available"}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          × {item.quantity}
                        </span>
                      </li>
                    ))}
                    {hiddenCount > 0 && (
                      <li className="text-xs font-medium text-muted-foreground">
                        + {hiddenCount} more{" "}
                        {hiddenCount === 1 ? "item" : "items"}
                      </li>
                    )}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3">
                  <p className="truncate text-[11px] text-muted-foreground">
                    Delivering to {order.shipping_address.city},{" "}
                    {order.shipping_address.country}
                    {order.shipping_status?.updated_at
                      ? ` · Updated ${formatDateTime(order.shipping_status.updated_at)}`
                      : ""}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedId(order.id)}
                  >
                    View details
                    <ChevronRight className="size-3.5" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedOrder && (
        <OrderDetailSheet
          key={selectedOrder.id}
          order={selectedOrder}
          open
          onOpenChange={(open) => {
            if (!open) setSelectedId(null);
          }}
          onCancelled={handleCancelled}
        />
      )}
    </div>
  );
}
