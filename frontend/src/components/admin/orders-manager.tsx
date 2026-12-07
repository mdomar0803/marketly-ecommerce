"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AdminPageHeader,
  EmptyState,
  InlineAlert,
  SectionCard,
  StatusPill,
  TableSkeleton,
} from "@/components/admin/ui";
import { getAdminOrders, updateShippingStatus } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { nextShippingStatuses, orderItemCount, orderNumber } from "@/lib/order-status";
import type { AdminOrder, ShippingStatus } from "@/lib/types/admin";

type PillTone = "success" | "warning" | "danger" | "neutral" | "info";

const PAGE_SIZE = 10;

const SHIPPING_STATUS_META: Record<
  ShippingStatus,
  { label: string; tone: PillTone }
> = {
  pending: { label: "Pending", tone: "neutral" },
  processing: { label: "Processing", tone: "info" },
  shipped: { label: "Shipped", tone: "warning" },
  delivered: { label: "Delivered", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

const SHIPPING_STATUSES: ShippingStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

function currentShippingStatus(order: AdminOrder): ShippingStatus {
  return order.shipping_status?.status ?? "pending";
}

export function OrdersManager() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [shippingFilter, setShippingFilter] = useState<ShippingStatus | "">("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const fetchOrders = useCallback(
    async (mode: "initial" | "refresh") => {
      if (mode === "initial") setIsLoading(true);
      setIsFetching(true);
      setError(null);

      try {
        const data = await getAdminOrders({
          page,
          limit: PAGE_SIZE,
          shippingStatus: shippingFilter || undefined,
          search: search || undefined,
        });
        setOrders(data.items);
        setTotal(data.total);
      } catch (fetchError) {
        setError(
          getApiErrorMessage(fetchError, "Could not load orders from the API."),
        );
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [page, shippingFilter, search],
  );

  useEffect(() => {
    // Initial and filter-driven loads share one function.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOrders("initial");
  }, [fetchOrders]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setShippingFilter("");
    setPage(1);
  };

  const handleUpdateStatus = async (
    order: AdminOrder,
    next: ShippingStatus,
  ) => {
    if (next === currentShippingStatus(order)) return;

    setUpdatingId(order.id);
    setNotice(null);

    try {
      const record = await updateShippingStatus(order.id, next);
      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? { ...item, shipping_status: record } : item,
        ),
      );
      setNotice({
        tone: "success",
        message: `Order ${orderNumber(order.id)} is now ${next}.`,
      });
    } catch (updateError) {
      setNotice({
        tone: "error",
        message: getApiErrorMessage(
          updateError,
          "Could not update the shipping status.",
        ),
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Fulfilment"
        title="Orders"
        description="Browse every order, filter by fulfilment stage, and update shipping status inline."
        actions={
          <Button
            variant="outline"
            onClick={() => void fetchOrders("refresh")}
            disabled={isFetching}
          >
            {isFetching ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Refresh
          </Button>
        }
      />

      {notice && (
        <InlineAlert tone={notice.tone}>
          <div className="flex items-start justify-between gap-3">
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </InlineAlert>
      )}

      {error && (
        <InlineAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void fetchOrders("refresh")}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </InlineAlert>
      )}

      <SectionCard
        title="Fulfilment board"
        description={
          total > 0
            ? `${total} order${total === 1 ? "" : "s"} found`
            : "Orders returned by the admin API"
        }
        action={
          <span className="text-xs font-medium text-muted-foreground">
            {isFetching && !isLoading
              ? "Syncing…"
              : `Page ${page} of ${totalPages}`}
          </span>
        }
        bodyClassName="p-0"
      >
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center">
          <form onSubmit={submitSearch} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by order, customer name or email…"
              className="h-10 pl-9 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </form>

          <div className="flex items-center gap-2">
            <Select
              value={shippingFilter || "all"}
              onValueChange={(value) => {
                setShippingFilter(
                  value === "all" ? "" : (value as ShippingStatus),
                );
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-full sm:w-44">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {SHIPPING_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {SHIPPING_STATUS_META[status].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              className="h-10 px-4"
              onClick={() => {
                setPage(1);
                setSearch(searchInput.trim());
              }}
            >
              Search
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Placed</th>
                <th className="px-5 py-3 font-semibold">Items</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Shipping</th>
                <th className="px-5 py-3 text-right font-semibold">Update</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton rows={6} columns={7} />
              ) : (
                orders.map((order) => {
                  const status = currentShippingStatus(order);
                  const statusMeta = SHIPPING_STATUS_META[status];
                  const allowed = nextShippingStatuses(status);
                  const isUpdating = updatingId === order.id;

                  return (
                    <tr
                      key={order.id}
                      className="border-b border-border align-top transition-colors last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-heading text-sm font-bold text-foreground">
                          {orderNumber(order.id)}
                        </p>
                        <p className="max-w-40 truncate font-mono text-[10px] text-muted-foreground">
                          {order.id}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="max-w-48 truncate text-sm font-medium text-foreground">
                          {order.user_name}
                        </p>
                        <p className="max-w-48 truncate text-[11px] text-muted-foreground">
                          {order.user_email || "No email on file"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {formatDateTime(order.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-foreground">
                        {orderItemCount(order)}
                      </td>
                      <td className="px-5 py-3.5 font-heading text-sm font-bold text-foreground">
                        {formatCurrency(order.total_price)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusPill tone={statusMeta.tone}>
                          {statusMeta.label}
                        </StatusPill>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Select
                            value={status}
                            onValueChange={(value) =>
                              void handleUpdateStatus(
                                order,
                                value as ShippingStatus,
                              )
                            }
                            disabled={isUpdating || allowed.length === 0}
                          >
                            <SelectTrigger
                              className="h-9 w-36"
                              title={
                                allowed.length === 0
                                  ? "This order has reached a final status."
                                  : undefined
                              }
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SHIPPING_STATUSES.map((option) => {
                                const selectable =
                                  option === status ||
                                  allowed.includes(option);

                                return (
                                  <SelectItem
                                    key={option}
                                    value={option}
                                    disabled={!selectable}
                                  >
                                    {SHIPPING_STATUS_META[option].label}
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                          {isUpdating && (
                            <Loader2 className="size-4 animate-spin text-primary" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && orders.length === 0 && !error && (
          <EmptyState
            icon={ClipboardList}
            title={
              search || shippingFilter
                ? "No orders match these filters"
                : "No orders yet"
            }
            description={
              search || shippingFilter
                ? "Try a different search term or fulfilment status."
                : "Orders will appear here as soon as customers check out."
            }
            action={
              (search || shippingFilter) && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        )}

        {!isLoading && total > 0 && (
          <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">{start}</span>–
              <span className="font-semibold text-foreground">{end}</span> of{" "}
              <span className="font-semibold text-foreground">{total}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="min-w-16 text-center text-xs font-semibold text-muted-foreground">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || isFetching}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}