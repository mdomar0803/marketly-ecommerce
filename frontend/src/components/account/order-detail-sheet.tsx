"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Printer,
  ReceiptText,
  RotateCcw,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AddressLines,
  AccountAlert,
  OrderStatusPill,
  StatusPill,
} from "@/components/account/ui";
import { OrderTimeline } from "@/components/account/order-timeline";
import { useCart } from "@/context/cart-context";
import {
  cancelAccountOrder,
  getPaymentByOrder,
  reorderAccountOrder,
} from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  isCancellable,
  orderItemCount,
  orderNumber,
} from "@/lib/order-status";
import { paymentGatewayLabel, paymentStatusMeta } from "@/lib/payment";
import { printOrderReceipt } from "@/lib/receipt";
import type { AccountOrder, Payment } from "@/lib/types/account";

function PaymentDetails({ payment }: { payment: Payment }) {
  const meta = paymentStatusMeta(payment.status);

  const references = [
    { label: "Gateway order", value: payment.pg_order_id },
    { label: "Payment ID", value: payment.pg_payment_id },
    { label: "Signature", value: payment.pg_signature },
  ].filter((item) => Boolean(item.value));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <CreditCard className="size-4 text-muted-foreground" />
          {paymentGatewayLabel(payment.payment_gateway)}
        </span>
        <StatusPill tone={meta.tone} withDot>
          {meta.label}
        </StatusPill>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Amount</span>
        <span className="font-heading text-base font-bold text-foreground">
          {formatCurrency(payment.amount)}
        </span>
      </div>

      {references.length > 0 && (
        <dl className="space-y-1.5 border-t border-border pt-3">
          {references.map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between gap-3"
            >
              <dt className="text-[11px] text-muted-foreground">
                {item.label}
              </dt>
              <dd className="break-all text-right font-mono text-[10px] text-foreground">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function OrderDetailSheet({
  order,
  open,
  onOpenChange,
  onCancelled,
}: {
  order: AccountOrder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCancelled: () => void;
}) {
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const [payment, setPayment] = useState<Payment | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const { refreshCart } = useCart();
  const [isReordering, setIsReordering] = useState(false);
  const [reorderMessage, setReorderMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const result = await getPaymentByOrder(order.id);
        if (!active) return;
        setPayment(result);
      } catch (error) {
        if (!active) return;
        setPaymentError(
          getApiErrorMessage(
            error,
            "We could not load the payment for this order.",
          ),
        );
      } finally {
        if (active) setPaymentLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [order.id]);

  const cancellable = isCancellable(order);
  const itemCount = orderItemCount(order);

  const handleCancel = async () => {
    setIsCancelling(true);
    setCancelError(null);

    try {
      await cancelAccountOrder(order.id);
      onCancelled();
      onOpenChange(false);
    } catch (error) {
      setCancelError(
        getApiErrorMessage(
          error,
          "We could not cancel this order. It may already be processing.",
        ),
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReorder = async () => {
    setIsReordering(true);
    setActionError(null);
    setReorderMessage(null);

    try {
      const result = await reorderAccountOrder(order.id);
      await refreshCart();
      setReorderMessage(
        result.skipped_items > 0
          ? `${result.msg} ${result.skipped_items} line(s) were unavailable and skipped.`
          : result.msg,
      );
    } catch (error) {
      setActionError(
        getApiErrorMessage(
          error,
          "We could not reorder these items. Please try again.",
        ),
      );
    } finally {
      setIsReordering(false);
    }
  };

  const handlePrint = () => {
    setActionError(null);

    if (!printOrderReceipt(order, payment)) {
      setActionError(
        "Your browser blocked the receipt window. Allow pop-ups and try again.",
      );
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg"
      >
        <div className="border-b border-border bg-muted/30 px-6 py-5 pr-14">
          <SheetHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SheetTitle className="font-mono text-sm tracking-wide">
                Order {orderNumber(order.id)}
              </SheetTitle>
              <OrderStatusPill order={order} />
            </div>
            <SheetDescription>
              Placed on {formatDateTime(order.created_at)} · {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"}
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="space-y-7 px-6 py-6">
          <section>
            <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <ReceiptText className="size-4 text-primary" />
              Items in this order
            </h3>
            <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border">
              {order.orderitems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 bg-card px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Package className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-snug text-foreground">
                        {item.product?.title ?? "Product no longer available"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 font-heading text-sm font-bold text-foreground">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
              <span className="text-sm font-semibold text-muted-foreground">
                Order total
              </span>
              <span className="font-heading text-lg font-bold text-foreground">
                {formatCurrency(order.total_price)}
              </span>
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <CreditCard className="size-4 text-primary" />
              Payment
            </h3>
            <div className="mt-3 rounded-xl border border-border p-4 text-sm">
              {paymentLoading ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  <span className="text-xs">Loading payment…</span>
                </div>
              ) : paymentError ? (
                <AccountAlert tone="error" className="text-xs">
                  {paymentError}
                </AccountAlert>
              ) : !payment ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  No payment record is attached to this order.
                </p>
              ) : (
                <PaymentDetails payment={payment} />
              )}
            </div>
          </section>

          <section>
            <h3 className="font-heading text-sm font-bold text-foreground">
              Delivery progress
            </h3>
            <div className="mt-3 rounded-xl border border-border p-4">
              <OrderTimeline order={order} />
            </div>
          </section>

          <section>
            <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <MapPin className="size-4 text-primary" />
              Shipping address
            </h3>
            <div className="mt-3 rounded-xl border border-border p-4 text-sm">
              <AddressLines address={order.shipping_address} />
            </div>
          </section>

          <section className="border-t border-border pt-5">
            <h3 className="font-heading text-sm font-bold text-foreground">
              Order actions
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => void handleReorder()}
                disabled={isReordering || order.orderitems.length === 0}
              >
                {isReordering ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RotateCcw className="size-4" />
                )}
                Reorder
              </Button>
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="size-4" />
                Print receipt
              </Button>
            </div>

            {reorderMessage && (
              <AccountAlert tone="success" className="mt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs">{reorderMessage}</span>
                  <Link
                    href="/cart"
                    className="text-xs font-semibold underline underline-offset-2"
                  >
                    View cart
                  </Link>
                </div>
              </AccountAlert>
            )}

            {actionError && (
              <p className="mt-2 text-xs font-medium text-destructive">
                {actionError}
              </p>
            )}
          </section>

          {cancellable && (
            <section className="border-t border-border pt-5">
              {showCancelConfirm ? (
                <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    Cancel this order?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Cancelling is permanent. This option disappears once
                    processing begins.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={handleCancel}
                      disabled={isCancelling}
                    >
                      {isCancelling ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <XCircle className="size-4" />
                      )}
                      Yes, cancel order
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowCancelConfirm(false)}
                      disabled={isCancelling}
                    >
                      Keep order
                    </Button>
                  </div>
                  {cancelError && (
                    <p className="mt-2 text-xs font-medium text-destructive">
                      {cancelError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Changed your mind?
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      You can cancel while the order is still pending.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setShowCancelConfirm(true)}
                  >
                    <XCircle className="size-4" />
                    Cancel order
                  </Button>
                </div>
              )}
            </section>
          )}

          {!cancellable && order.status !== "cancelled" && (
            <AccountAlert tone="info" className="text-xs">
              This order can no longer be cancelled because it has moved past
              the pending stage.
            </AccountAlert>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
