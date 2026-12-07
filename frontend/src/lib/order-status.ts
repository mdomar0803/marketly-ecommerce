import type { AccountOrder, ShippingStatus } from "@/lib/types/account";

export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

export type OrderLifecycle = ShippingStatus;

interface StatusMeta {
  label: string;
  tone: StatusTone;
  description: string;
}

export const ORDER_STATUS_META: Record<OrderLifecycle, StatusMeta> = {
  pending: {
    label: "Pending",
    tone: "neutral",
    description: "Order confirmed. We will start packing it shortly.",
  },
  processing: {
    label: "Processing",
    tone: "warning",
    description: "Your items are being picked and packed.",
  },
  shipped: {
    label: "Shipped",
    tone: "info",
    description: "Your parcel is on the way to your address.",
  },
  delivered: {
    label: "Delivered",
    tone: "success",
    description: "Delivered. We hope you enjoy your order.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "danger",
    description: "This order was cancelled and will not be shipped.",
  },
};

/** A single lifecycle value derived from the order + shipping status rows. */
export function getOrderLifecycle(order: AccountOrder): OrderLifecycle {
  if (order.status === "cancelled") return "cancelled";
  return order.shipping_status?.status ?? "pending";
}

export function orderStatusMeta(order: AccountOrder): StatusMeta {
  return ORDER_STATUS_META[getOrderLifecycle(order)];
}

export function isCancellable(order: AccountOrder): boolean {
  return (
    order.status !== "cancelled" &&
    getOrderLifecycle(order) === "pending"
  );
}

export function isActiveOrder(order: AccountOrder): boolean {
  const lifecycle = getOrderLifecycle(order);
  return lifecycle === "pending" || lifecycle === "processing" || lifecycle === "shipped";
}

/** Step index used by the tracking timeline: placed, processing, shipped, delivered. */
export function trackingStep(order: AccountOrder): number {
  switch (getOrderLifecycle(order)) {
    case "processing":
      return 1;
    case "shipped":
      return 2;
    case "delivered":
      return 3;
    default:
      return 0;
  }
}

export function sortOrdersNewestFirst(orders: AccountOrder[]): AccountOrder[] {
  return [...orders].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export function orderNumber(orderId: string): string {
  return `#${orderId.slice(0, 8).toUpperCase()}`;
}

export function orderItemCount(order: AccountOrder): number {
  return order.orderitems.reduce((count, item) => count + item.quantity, 0);
}

/**
 * Valid fulfilment transitions (mirrors the backend guard).
 * Cancellation is only allowed while an order is still pending.
 */
export const SHIPPING_TRANSITIONS: Record<
  ShippingStatus,
  ShippingStatus[]
> = {
  pending: ["processing", "cancelled"],
  processing: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function nextShippingStatuses(
  current: ShippingStatus,
): ShippingStatus[] {
  return SHIPPING_TRANSITIONS[current] ?? [];
}
