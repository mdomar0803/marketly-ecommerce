"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  Loader2,
  ReceiptText,
  RefreshCw,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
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
  StatCard,
  StatusPill,
  TableSkeleton,
} from "@/components/admin/ui";
import { getAdminPayments } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  paymentGatewayLabel,
  paymentReference,
  paymentStatusMeta,
} from "@/lib/payment";
import { orderNumber } from "@/lib/order-status";
import type { PaymentStatus } from "@/lib/types/account";
import type { AdminPayment } from "@/lib/types/admin";

const STATUSES: PaymentStatus[] = [
  "success",
  "pending",
  "failed",
  "cancelled",
];

export function PaymentsManager() {
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "">("");
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(
    async (mode: "initial" | "refresh") => {
      if (mode === "initial") setIsLoading(true);
      setIsFetching(true);
      setError(null);

      try {
        const data = await getAdminPayments({
          status: statusFilter || undefined,
        });
        setPayments(data);
      } catch (fetchError) {
        setError(
          getApiErrorMessage(
            fetchError,
            "Could not load payments from the API.",
          ),
        );
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [statusFilter],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchPayments("initial");
  }, [fetchPayments]);

  const totalCollected = payments
    .filter((payment) => payment.is_paid)
    .reduce((sum, payment) => sum + payment.amount, 0);
  const paidCount = payments.filter((payment) => payment.is_paid).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Revenue"
        title="Payments"
        description="Every payment recorded by the mock gateway, with customer, order, and reference details."
        actions={
          <Button
            variant="outline"
            onClick={() => void fetchPayments("refresh")}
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

      {error && (
        <InlineAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void fetchPayments("refresh")}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </InlineAlert>
      )}

      {!isLoading && payments.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCard
            label="Collected (filtered)"
            value={formatCurrency(totalCollected)}
            hint={`${paidCount} successful payment${paidCount === 1 ? "" : "s"}`}
            icon={Wallet}
          />
          <StatCard
            label="Transactions"
            value={String(payments.length)}
            hint="Records returned for this filter"
            icon={ReceiptText}
            tone="blue"
          />
        </div>
      )}

      <SectionCard
        title="Payment records"
        description="Newest first, gathered across every customer."
        action={
          <Select
            value={statusFilter || "all"}
            onValueChange={(value) =>
              setStatusFilter(value === "all" ? "" : (value as PaymentStatus))
            }
          >
            <SelectTrigger className="h-9 w-40">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {paymentStatusMeta(status).label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Gateway</th>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeleton rows={6} columns={7} />
              ) : (
                payments.map((payment) => {
                  const meta = paymentStatusMeta(payment.status);
                  const reference = paymentReference(payment);

                  return (
                    <tr
                      key={payment.id}
                      className="border-b border-border transition-colors last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-heading text-sm font-bold text-foreground">
                          {orderNumber(payment.order_id)}
                        </p>
                        <p className="max-w-40 truncate font-mono text-[10px] text-muted-foreground">
                          {payment.order_id}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="max-w-48 truncate text-sm font-medium text-foreground">
                          {payment.user_name}
                        </p>
                        <p className="max-w-48 truncate text-[11px] text-muted-foreground">
                          {payment.user_email || "No email on file"}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-heading text-sm font-bold text-foreground">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {paymentGatewayLabel(payment.payment_gateway)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className="block max-w-40 truncate font-mono text-[10px] text-muted-foreground"
                          title={reference ?? undefined}
                        >
                          {reference ?? "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {formatDateTime(payment.created_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && payments.length === 0 && !error && (
          <EmptyState
            icon={CreditCard}
            title={
              statusFilter
                ? "No payments match this status"
                : "No payments recorded yet"
            }
            description={
              statusFilter
                ? "Try a different payment status filter."
                : "Payments appear here as soon as orders are placed."
            }
            action={
              statusFilter ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStatusFilter("")}
                >
                  Clear filter
                </Button>
              ) : undefined
            }
          />
        )}
      </SectionCard>

      <div className="flex items-start gap-2 rounded-xl border border-new/20 bg-new/5 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        <span>
          All payments are processed by the mock gateway in test mode. Amounts
          are captured from the authoritative cart total, so they cannot be
          tampered with at checkout.
        </span>
      </div>
    </div>
  );
}