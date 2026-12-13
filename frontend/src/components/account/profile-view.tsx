"use client";

import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Fingerprint,
  Loader2,
  Mail,
  MailCheck,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { AccountAlert, AccountPageHeader, AccountSection, StatusPill } from "@/components/account/ui";
import { useAuth } from "@/context/auth-context";
import { sendVerificationEmail } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { initials } from "@/lib/format";

export function ProfileView() {
  const { user } = useAuth();
  const [isSending, setIsSending] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(
    null,
  );
  const [verificationError, setVerificationError] = useState<string | null>(
    null,
  );

  if (!user) return null;

  const handleSendVerification = async () => {
    setIsSending(true);
    setVerificationError(null);
    setVerificationMessage(null);

    try {
      const response = await sendVerificationEmail();
      setVerificationMessage(
        response?.msg ??
          response?.message ??
          "Verification email queued. The API currently prints the link in the backend console.",
      );
    } catch (error) {
      setVerificationError(
        getApiErrorMessage(
          error,
          "We could not send the verification email. Please try again.",
        ),
      );
    } finally {
      setIsSending(false);
    }
  };

  const details = [
    { label: "Full name", value: user.name },
    { label: "Email address", value: user.email },
    {
      label: "Account type",
      value: user.is_admin ? "Administrator" : "Customer",
    },
  ];

  return (
    <div className="space-y-6">
      <AccountPageHeader
        eyebrow="Account"
        title="Profile"
        description="Your identity across Tanimshut, returned by the account API."
        actions={
          <Button variant="outline" asChild>
            <Link href="/account/security">
              <ShieldCheck className="size-4" />
              Password settings
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <AccountSection
            title="Personal details"
            description="These values identify your account and appear on orders."
            icon={UserRound}
          >
            <div className="flex flex-col gap-4 rounded-xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:flex-row sm:items-center">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm shadow-primary/25">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-heading text-xl font-bold text-foreground">
                    {user.name}
                  </p>
                  {user.is_admin && <StatusPill tone="info">Admin</StatusPill>}
                </div>
                <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                  <Mail className="size-3.5" />
                  {user.email}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusPill
                    tone={user.is_verified ? "success" : "warning"}
                    withDot
                  >
                    {user.is_verified ? "Email verified" : "Email unverified"}
                  </StatusPill>
                  <StatusPill
                    tone={user.is_active === false ? "danger" : "success"}
                    withDot
                  >
                    {user.is_active === false ? "Inactive" : "Active"}
                  </StatusPill>
                </div>
              </div>
            </div>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-border px-4 py-3"
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="mt-1 truncate text-sm font-medium text-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}

              <div className="rounded-lg border border-border px-4 py-3">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <Fingerprint className="size-3" />
                  Account ID
                </dt>
                <dd className="mt-1 break-all font-mono text-[11px] text-foreground">
                  {user.id}
                </dd>
              </div>
            </dl>

            <p className="mt-4 flex items-start gap-2 rounded-lg bg-muted/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
              <CalendarDays className="mt-0.5 size-3.5 shrink-0" />
              Name and email editing is not exposed by the account API yet, so
              these fields are read-only for now. Password changes and email
              verification are available.
            </p>
          </AccountSection>

          <AccountSection
            title="What you can manage"
            description="Shortcuts to the parts of your account this dashboard controls."
            icon={BadgeCheck}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/account/orders"
                className="group rounded-lg border border-border px-4 py-3.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <p className="font-heading text-sm font-bold text-foreground group-hover:text-primary">
                  Orders & receipts
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Track deliveries, open order details, and cancel pending
                  orders.
                </p>
              </Link>
              <Link
                href="/account/addresses"
                className="group rounded-lg border border-border px-4 py-3.5 transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <p className="font-heading text-sm font-bold text-foreground group-hover:text-primary">
                  Address book
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Add, edit, and remove the delivery addresses used at checkout.
                </p>
              </Link>
            </div>
          </AccountSection>
        </div>

        <div className="space-y-6">
          <AccountSection
            title="Email verification"
            description="Verified accounts get order and security notices."
            icon={MailCheck}
          >
            {user.is_verified ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
                    <BadgeCheck className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Your email is verified
                    </p>
                    <p className="text-xs text-muted-foreground">
                      You are all set — no action needed.
                    </p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Verification keeps your order notifications and password
                  resets tied to the right inbox.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Verify <span className="font-semibold text-foreground">{user.email}</span>{" "}
                  to secure your account and receive order updates.
                </p>

                {verificationMessage && (
                  <AccountAlert tone="success">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs">{verificationMessage}</span>
                      <button
                        type="button"
                        aria-label="Dismiss message"
                        onClick={() => setVerificationMessage(null)}
                        className="shrink-0 opacity-70 hover:opacity-100"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  </AccountAlert>
                )}

                {verificationError && (
                  <AccountAlert tone="error">
                    <span className="text-xs">{verificationError}</span>
                  </AccountAlert>
                )}

                <Button
                  className="w-full"
                  onClick={handleSendVerification}
                  disabled={isSending}
                >
                  {isSending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Mail className="size-4" />
                  )}
                  Send verification email
                </Button>

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Heads up: the backend currently prints the verification link
                  in its console instead of sending mail.
                </p>
              </div>
            )}
          </AccountSection>

          <AccountSection
            title="Privacy"
            description="How your details are used."
            icon={ShieldCheck}
          >
            <ul className="space-y-3 text-xs leading-relaxed text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                Orders are scoped to your account — other customers cannot read
                them.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                Session tokens live in HTTP-only cookies, never in local
                storage.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                You can revoke access any time from the Security page.
              </li>
            </ul>
          </AccountSection>
        </div>
      </div>
    </div>
  );
}
