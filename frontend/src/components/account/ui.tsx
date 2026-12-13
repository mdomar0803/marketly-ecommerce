import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  MapPin,
  PackageOpen,
  XCircle,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { StatusTone } from "@/lib/order-status";
import { orderNumber, orderStatusMeta } from "@/lib/order-status";
import type { AccountOrder, ShippingAddress } from "@/lib/types/account";

/* -------------------------------------------------------------------------- */
/*  Page header                                                               */
/* -------------------------------------------------------------------------- */

export function AccountPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
        )}
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cards                                                                     */
/* -------------------------------------------------------------------------- */

export function AccountSection({
  title,
  description,
  action,
  icon: Icon,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card className={cn("flex flex-col overflow-hidden rounded-xl", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15">
              <Icon className="size-4" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="font-heading text-base font-bold text-foreground">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>
        {action}
      </div>
      <div className={cn("flex-1 p-5", bodyClassName)}>{children}</div>
    </Card>
  );
}

const iconTones = {
  primary: "bg-primary/10 text-primary ring-primary/20",
  blue: "bg-new/10 text-new ring-new/20",
  amber: "bg-warning/15 text-warning ring-warning/25",
  rose: "bg-destructive/10 text-destructive ring-destructive/20",
  violet: "bg-violet-500/10 text-violet-500 ring-violet-500/20",
} as const;

export type StatTone = keyof typeof iconTones;

export function AccountStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
  isLoading = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: StatTone;
  isLoading?: boolean;
}) {
  return (
    <Card className="rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          {isLoading ? (
            <div className="mt-2.5 h-7 w-20 animate-pulse rounded bg-muted" />
          ) : (
            <p className="mt-2 truncate font-heading text-2xl font-bold tracking-tight text-foreground">
              {value}
            </p>
          )}
          {hint && (
            <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
            iconTones[tone],
          )}
        >
          <Icon className="size-4.5" />
        </span>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*  Status pills                                                              */
/* -------------------------------------------------------------------------- */

const pillTones: Record<StatusTone, string> = {
  success: "bg-primary/10 text-primary ring-primary/20",
  warning: "bg-warning/15 text-warning ring-warning/25",
  danger: "bg-destructive/10 text-destructive ring-destructive/20",
  neutral: "bg-muted text-muted-foreground ring-border",
  info: "bg-new/10 text-new ring-new/20",
};

const dotTones: Record<StatusTone, string> = {
  success: "bg-primary",
  warning: "bg-warning",
  danger: "bg-destructive",
  neutral: "bg-muted-foreground",
  info: "bg-new",
};

export function StatusPill({
  tone = "neutral",
  children,
  withDot = false,
  className,
}: {
  tone?: StatusTone;
  children: React.ReactNode;
  withDot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1",
        pillTones[tone],
        className,
      )}
    >
      {withDot && (
        <span className={cn("size-1.5 rounded-full", dotTones[tone])} />
      )}
      {children}
    </span>
  );
}

export function OrderStatusPill({ order }: { order: AccountOrder }) {
  const meta = orderStatusMeta(order);

  return (
    <StatusPill tone={meta.tone} withDot>
      {meta.label}
    </StatusPill>
  );
}

/* -------------------------------------------------------------------------- */
/*  Alerts, empty and loading states                                          */
/* -------------------------------------------------------------------------- */

const alertTones = {
  error: {
    wrap: "border-destructive/25 bg-destructive/10 text-destructive",
    Icon: XCircle,
  },
  success: {
    wrap: "border-primary/25 bg-primary/10 text-primary",
    Icon: CheckCircle2,
  },
  warning: {
    wrap: "border-warning/30 bg-warning/10 text-warning",
    Icon: AlertTriangle,
  },
  info: {
    wrap: "border-new/25 bg-new/10 text-new",
    Icon: Info,
  },
} as const;

export function AccountAlert({
  tone = "info",
  children,
  className,
}: {
  tone?: keyof typeof alertTones;
  children: React.ReactNode;
  className?: string;
}) {
  const { wrap, Icon } = alertTones[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        wrap,
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function AccountEmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-7" />
      </span>
      <div>
        <p className="font-heading text-base font-bold text-foreground">
          {title}
        </p>
        {description && (
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function AccountListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 px-5 py-4 first:rounded-t-xl last:rounded-b-xl"
        >
          <div className="size-10 animate-pulse rounded-lg bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-36 animate-pulse rounded bg-muted" />
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-6 w-16 animate-pulse rounded-full bg-muted" />
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Address                                                                   */
/* -------------------------------------------------------------------------- */

export function AddressLines({
  address,
  className,
}: {
  address: ShippingAddress;
  className?: string;
}) {
  return (
    <address className={cn("not-italic leading-relaxed", className)}>
      <span className="block font-semibold text-foreground">{address.name}</span>
      <span className="block text-muted-foreground">
        {address.address_line1}
        {address.address_line2 ? `, ${address.address_line2}` : ""}
      </span>
      <span className="block text-muted-foreground">
        {address.city}, {address.state} {address.pin_code}
      </span>
      <span className="block text-muted-foreground">{address.country}</span>
    </address>
  );
}

export function ShippingAddressCard({
  address,
  isDefault,
  badge,
  footer,
  className,
}: {
  address: ShippingAddress;
  isDefault?: boolean;
  badge?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-soft",
        isDefault && "border-primary/30 ring-1 ring-primary/10",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MapPin className="size-4" />
          </span>
          <p className="font-heading text-sm font-bold text-foreground">
            {isDefault ? "Default address" : "Saved address"}
          </p>
        </div>
        {badge}
      </div>
      <AddressLines address={address} className="mt-4 flex-1 text-sm" />
      {footer && <div className="mt-4 border-t border-border pt-3">{footer}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Misc                                                                      */
/* -------------------------------------------------------------------------- */

export function OrderReference({ id }: { id: string }) {
  return (
    <span className="font-mono text-[11px] font-semibold text-muted-foreground">
      {orderNumber(id)}
    </span>
  );
}
