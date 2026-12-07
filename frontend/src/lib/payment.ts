import type { StatusTone } from "@/lib/order-status";
import type { Payment, PaymentStatus } from "@/lib/types/account";

interface PaymentStatusMeta {
  label: string;
  tone: StatusTone;
  description: string;
}

export const PAYMENT_STATUS_META: Record<PaymentStatus, PaymentStatusMeta> = {
  success: {
    label: "Paid",
    tone: "success",
    description: "Payment captured successfully.",
  },
  failed: {
    label: "Failed",
    tone: "danger",
    description: "The payment was declined.",
  },
  pending: {
    label: "Pending",
    tone: "warning",
    description: "Waiting for the gateway to confirm.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "neutral",
    description: "This payment was cancelled.",
  },
};

export function paymentStatusMeta(status: PaymentStatus): PaymentStatusMeta {
  return PAYMENT_STATUS_META[status] ?? PAYMENT_STATUS_META.pending;
}

export function paymentGatewayLabel(gateway: Payment["payment_gateway"]): string {
  return gateway === "razorpay" ? "Razorpay" : "Mock gateway";
}

/** Most useful mock reference for a compact receipt line. */
export function paymentReference(payment: Payment): string | null {
  return (
    payment.pg_payment_id ?? payment.pg_order_id ?? payment.pg_signature ?? null
  );
}