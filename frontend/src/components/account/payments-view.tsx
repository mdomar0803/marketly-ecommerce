"use client";

import Link from "next/link";
import {
  CreditCard,
  Loader2,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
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
  StatusPill,
} from "@/components/account/ui";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  paymentGatewayLabel,
  paymentReference,
  paymentStatusMeta,
} from "@/lib/payment";
import { orderNumber } from "@/lib/order-status";
import { useAccountPayments } from "@/lib/use-account-data";
import type { Payment } from "@/lib/types/account";

function PaymentRow({ payment }: { payment: Payment }) {
  const meta = paymentStatusMeta(payment.status);
  const reference = paymentReference(payment);

  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
          <CreditCard className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-heading text-sm font-bold text-foreground">
            Order {orderNumber(payment.order_id)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {formatDateTime(payment.created_at)} ·{" "}
            {paymentGatewayLabel(payment.payment_gateway)}
          </p>
          {reference && (
            <p
              className="mt-1 truncate font-mono text-[10px] text-muted-foreground"
              title={reference}
            >
              Ref {reference}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="text-right">
          <p className="font-heading text-sm font-bold text-foreground">
            {formatCurrency(payment.amount)}
          </p>
          <p className="text-[11px] text-muted-foreground">Amount</p>
        </div>
        <StatusPill tone={meta.tone} withDot>
          {meta.label}
        </StatusPill>
      </div>
    </li>
  );
}

export function PaymentsView() {
  const { payments, isLoading, isRefreshing, error, reload } =
    useAccountPayments();

  const paidPayments = payments.filter((payment) => payment.is_paid);
  const totalPaid = paidPayments.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  );

  return (
    <div className="space-y-6">
      <AccountPageHeader
        eyebrow="Billing"
        title="Payments"
        description="Every payment on your account, scoped to your session, with gateway status and receipt references."
        actions={
          <Button
            variant="outline"
            onClick={() => void reload()}
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Refresh
          </Button>
        }
      />

      {error && (
        <AccountAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void reload()}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </AccountAlert>
      )}

      {!isLoading && payments.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <AccountStatCard
            label="Total paid"
            value={formatCurrency(totalPaid)}
            hint={`${paidPayments.length} successful payment${
              paidPayments.length === 1 ? "" : "s"
            }`}
            icon={Wallet}
          />
          <AccountStatCard
            label="Transactions"
            value={String(payments.length)}
            hint="Across all your orders"
            icon={ReceiptText}
            tone="blue"
          />
        </div>
      )}

      <AccountSection
        title="Payment history"
        description="Newest first. Each order has one payment record."
        icon={CreditCard}
      >
        {isLoading ? (
          <AccountListSkeleton rows={4} />
        ) : payments.length === 0 ? (
          <AccountEmptyState
            icon={CreditCard}
            title="No payments yet"
            description="Your payments will appear here after you place your first order."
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
          <ul className="divide-y divide-border">
            {payments.map((payment) => (
              <PaymentRow key={payment.id} payment={payment} />
            ))}
          </ul>
        )}
      </AccountSection>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Payments are processed by the mock gateway in test mode — no real money
        moves. Open an order under{" "}
        <Link
          href="/account/orders"
          className="font-semibold text-primary hover:underline"
        >
          My orders
        </Link>{" "}
        for the full receipt.
      </p>
    </div>
  );
}