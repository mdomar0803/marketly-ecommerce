"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AdminPageHeader,
  InlineAlert,
  SectionCard,
  StatusPill,
} from "@/components/admin/ui";
import { getAdminOrders, updateShippingStatus } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { orderNumber } from "@/lib/order-status";
import type {
  AdminOrder,
  ShippingStatus,
  ShippingStatusRecord,
} from "@/lib/types/admin";

type PillTone = "success" | "warning" | "danger" | "neutral" | "info";

const STATUS_META: {
  value: ShippingStatus;
  label: string;
  description: string;
  tone: PillTone;
  icon: typeof Clock;
}[] = [
  {
    value: "pending",
    label: "Pending",
    description: "The order is waiting to enter fulfilment.",
    tone: "neutral",
    icon: Clock,
  },
  {
    value: "processing",
    label: "Processing",
    description: "The order is being packed or prepared.",
    tone: "info",
    icon: PackageCheck,
  },
  {
    value: "shipped",
    label: "Shipped",
    description: "The parcel has left the warehouse.",
    tone: "warning",
    icon: Truck,
  },
  {
    value: "delivered",
    label: "Delivered",
    description: "The customer has received the order.",
    tone: "success",
    icon: CheckCircle2,
  },
  {
    value: "cancelled",
    label: "Cancelled",
    description: "Fulfilment was stopped for this order.",
    tone: "danger",
    icon: XCircle,
  },
];

function statusMeta(status: ShippingStatus) {
  return STATUS_META.find((item) => item.value === status) ?? STATUS_META[0];
}

export function ShippingManager() {
  const [orderId, setOrderId] = useState("");
  const [status, setStatus] = useState<ShippingStatus>("processing");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [result, setResult] = useState<ShippingStatusRecord | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    setOrdersError(null);

    try {
      const data = await getAdminOrders({ page: 1, limit: 100 });
      setOrders(data.items);
    } catch (loadError) {
      setOrdersError(
        getApiErrorMessage(loadError, "Could not load orders from the API."),
      );
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrders();
  }, [loadOrders]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmed = orderId.trim();
    if (!trimmed) {
      setError("Select an order to update.");
      return;
    }

    setIsSaving(true);
    try {
      const record = await updateShippingStatus(trimmed, status);
      setResult(record);
      setOrders((current) =>
        current.map((order) =>
          order.id === record.order_id
            ? { ...order, shipping_status: record }
            : order,
        ),
      );
      setSuccess(
        `Shipping status for ${orderNumber(record.order_id)} is now ${record.status}.`,
      );
    } catch (submitError) {
      setError(
        getApiErrorMessage(
          submitError,
          "Could not update the shipping status. Try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const currentMeta = statusMeta(status);
  const CurrentIcon = currentMeta.icon;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Fulfilment"
        title="Shipping status"
        description="Update the shipping status for an order using the admin-only PATCH endpoint."
      />

      {error && <InlineAlert tone="error">{error}</InlineAlert>}
      {success && (
        <InlineAlert tone="success">
          <div className="flex items-start justify-between gap-3">
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </InlineAlert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SectionCard
            title="Update an order"
            description="The API looks up the order by its UUID and replaces its shipping status."
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Order
                  </Label>
                  <button
                    type="button"
                    onClick={() => void loadOrders()}
                    disabled={isLoadingOrders}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary transition-opacity hover:underline disabled:opacity-60"
                  >
                    {isLoadingOrders ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <RefreshCw className="size-3" />
                    )}
                    Refresh orders
                  </button>
                </div>

                {ordersError ? (
                  <InlineAlert tone="error">{ordersError}</InlineAlert>
                ) : (
                  <Select
                    value={orderId}
                    onValueChange={setOrderId}
                    disabled={isLoadingOrders || orders.length === 0}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue
                        placeholder={
                          isLoadingOrders
                            ? "Loading orders…"
                            : orders.length === 0
                              ? "No orders available"
                              : "Select an order"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {orders.map((order) => (
                        <SelectItem key={order.id} value={order.id}>
                          {orderNumber(order.id)} — {order.user_name} (
                          {
                            statusMeta(
                              order.shipping_status?.status ?? "pending",
                            ).label
                          }
                          )
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                <p className="text-[11px] text-muted-foreground">
                  Orders come from the admin order list. Pick one to change its
                  fulfilment status.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    New status
                  </Label>
                  <Select
                    value={status}
                    onValueChange={(value) =>
                      setStatus(value as ShippingStatus)
                    }
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Select a status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_META.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="submit"
                  className="h-11"
                  disabled={isSaving || !orderId.trim()}
                >
                  {isSaving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ArrowRight className="size-4" />
                  )}
                  Update status
                </Button>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-background text-primary ring-1 ring-border">
                  <CurrentIcon className="size-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Selected status
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {currentMeta.label} — {currentMeta.description}
                  </p>
                </div>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            title="Latest API response"
            description="The updated shipping record returned by the backend."
          >
            {result ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Order
                    </p>
                    <p className="break-all font-mono text-xs text-foreground">
                      {result.order_id}
                    </p>
                  </div>
                  <StatusPill tone={statusMeta(result.status).tone}>
                    {statusMeta(result.status).label}
                  </StatusPill>
                </div>

                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-lg border border-border px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Shipping record ID
                    </dt>
                    <dd className="mt-1 break-all font-mono text-xs text-foreground">
                      {result.id}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Updated at
                    </dt>
                    <dd className="mt-1 text-xs font-medium text-foreground">
                      {formatDateTime(result.updated_at)}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
                <Truck className="size-7 text-muted-foreground" />
                <p className="text-sm font-medium text-muted-foreground">
                  Submit an update to see the returned shipping record here.
                </p>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard
            title="Status guide"
            description="The five statuses supported by the shipping API."
            bodyClassName="p-0"
          >
            <ul className="divide-y divide-border">
              {STATUS_META.map((item) => {
                const Icon = item.icon;
                const active = item.value === status;

                return (
                  <li key={item.value}>
                    <button
                      type="button"
                      onClick={() => setStatus(item.value)}
                      className={
                        active
                          ? "flex w-full items-start gap-3 bg-primary/5 px-5 py-3.5 text-left"
                          : "flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-muted/40"
                      }
                    >
                      <span
                        className={
                          active
                            ? "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/20"
                            : "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground ring-1 ring-border"
                        }
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="font-heading text-sm font-bold text-foreground">
                            {item.label}
                          </span>
                          {active && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                              Selected
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </SectionCard>

          <div className="rounded-xl border border-new/20 bg-new/5 p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-new">
              <ShieldCheck className="size-3.5" />
              Admin endpoint
            </p>
            <code className="mt-2 block break-all rounded-md bg-background px-2.5 py-2 font-mono text-[11px] text-foreground ring-1 ring-border">
              PATCH /api/shippings/status/{"{order_id}"}
            </code>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              This route requires an authenticated administrator and accepts a
              body of{" "}
              <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
                {"{ status }"}
              </code>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
