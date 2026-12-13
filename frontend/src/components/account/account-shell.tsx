"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  CreditCard,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MailWarning,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { toast } from "react-toastify";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { sendVerificationEmail } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

const NAV_ITEMS = [
  {
    href: "/account",
    label: "Overview",
    description: "Account summary and recent activity",
    icon: Home,
  },
  {
    href: "/account/orders",
    label: "My Orders",
    description: "Track and manage your purchases",
    icon: Package,
  },
  {
    href: "/account/payments",
    label: "Payments",
    description: "Receipts and payment history",
    icon: CreditCard,
  },
  {
    href: "/account/addresses",
    label: "Addresses",
    description: "Delivery addresses for checkout",
    icon: MapPin,
  },
  {
    href: "/account/profile",
    label: "Profile",
    description: "Personal details and verification",
    icon: UserRound,
  },
  {
    href: "/account/security",
    label: "Security",
    description: "Password and session controls",
    icon: ShieldCheck,
  },
];

function pageMeta(pathname: string) {
  const exact = NAV_ITEMS.find((item) => item.href === pathname);
  if (exact) return exact;

  const nested = NAV_ITEMS.find(
    (item) => item.href !== "/account" && pathname.startsWith(`${item.href}/`),
  );

  return nested ?? NAV_ITEMS[0];
}

function isActive(pathname: string, href: string) {
  if (href === "/account") return pathname === "/account";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function AccountNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Account" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon
              className={cn(
                "size-4.5 shrink-0",
                active
                  ? "text-primary-foreground"
                  : "text-muted-foreground group-hover:text-primary",
              )}
            />
            <span className="min-w-0">
              <span className="block truncate">{item.label}</span>
              <span
                className={cn(
                  "block truncate text-[10px] font-medium",
                  active
                    ? "text-primary-foreground/70"
                    : "text-muted-foreground/70",
                )}
              >
                {item.description}
              </span>
            </span>
            {active && <ChevronRight className="ml-auto size-4 opacity-70" />}
          </Link>
        );
      })}
    </nav>
  );
}

function AccountIdentityCard({
  name,
  email,
  isVerified,
}: {
  name: string;
  email: string;
  isVerified: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-4">
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm shadow-primary/25">
          {initials(name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-heading text-sm font-bold text-foreground">
            {name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">{email}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1",
            isVerified
              ? "bg-primary/10 text-primary ring-primary/20"
              : "bg-warning/15 text-warning ring-warning/25",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              isVerified ? "bg-primary" : "bg-warning",
            )}
          />
          {isVerified ? "Verified" : "Unverified"}
        </span>
        <span className="text-[10px] font-medium text-muted-foreground">
          Marketly customer
        </span>
      </div>
    </div>
  );
}

function UnverifiedEmailBanner({ email }: { email: string }) {
  const [isSending, setIsSending] = useState(false);

  const handleResend = async () => {
    setIsSending(true);

    try {
      await sendVerificationEmail();
      toast.success(
        "Verification email queued. The API prints the link in the backend console.",
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "We could not send the verification email. Please try again.",
        ),
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <MailWarning className="mt-0.5 size-4 shrink-0 text-warning" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">
            Verify your email address
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">{email}</span> is not
            verified yet. Confirm it to receive order and security notices.
          </p>
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => void handleResend()}
        disabled={isSending}
        className="shrink-0 gap-2"
      >
        {isSending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Mail className="size-4" />
        )}
        Resend email
      </Button>
    </div>
  );
}

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? "/account";
  const meta = pageMeta(pathname);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Loading your account…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6 lg:py-10">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
      >
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <ChevronRight className="size-3" />
        <Link href="/account" className="transition-colors hover:text-primary">
          My account
        </Link>
        {meta.href !== "/account" && (
          <>
            <ChevronRight className="size-3" />
            <span className="text-foreground">{meta.label}</span>
          </>
        )}
      </nav>

      {!user.is_verified && <UnverifiedEmailBanner email={user.email} />}

      <div className="mt-4 grid gap-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <aside className="hidden lg:sticky lg:top-36 lg:block">
          <div className="space-y-4">
            <AccountIdentityCard
              name={user.name}
              email={user.email}
              isVerified={Boolean(user.is_verified)}
            />

            <div className="rounded-xl border border-border bg-card p-2 shadow-soft">
              <AccountNav pathname={pathname} />
            </div>

            <div className="rounded-xl border border-border bg-card p-3 shadow-soft">
              <Link
                href="/shop"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ShoppingBag className="size-4 text-primary" />
                Continue shopping
              </Link>
              {user.is_admin && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <LayoutDashboard className="size-4 text-new" />
                  Admin dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-4" />
                Sign out
              </button>
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="-mx-1 overflow-x-auto pb-1 lg:hidden">
            <div className="flex w-max gap-2 px-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <Reveal className="mt-4 lg:mt-0">{children}</Reveal>

          <div className="mt-6 flex flex-col gap-2 sm:hidden">
            <Button variant="outline" asChild>
              <Link href="/shop">
                <ShoppingBag className="size-4" />
                Continue shopping
              </Link>
            </Button>
            <Button
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => void logout()}
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
