"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, MailWarning } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AccountAlert } from "@/components/account/ui";
import { verifyEmail } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAuth } from "@/context/auth-context";

type Status = "loading" | "success" | "error";

export function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { user, fetchUser } = useAuth();

  const [status, setStatus] = useState<Status>(token ? "loading" : "error");
  const [message, setMessage] = useState<string | null>(
    token ? null : "This verification link is missing its token.",
  );
  const requested = useRef(false);

  useEffect(() => {
    if (!token || requested.current) return;
    requested.current = true;

    let active = true;

    void (async () => {
      try {
        const response = await verifyEmail(token);
        if (!active) return;
        setStatus("success");
        setMessage(response?.msg ?? "Your email has been verified.");
        if (user) await fetchUser();
      } catch (error) {
        if (!active) return;
        setStatus("error");
        setMessage(
          getApiErrorMessage(
            error,
            "This verification link may be invalid or already used.",
          ),
        );
      }
    })();

    return () => {
      active = false;
    };
  }, [token, user, fetchUser]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Verifying your email…</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <p className="font-heading text-lg font-bold text-foreground">
            Email verified
          </p>
        </div>
        <AccountAlert tone="success">
          <span className="text-xs leading-relaxed">{message}</span>
        </AccountAlert>
        <div className="flex flex-col gap-2">
          <Button asChild className="w-full h-11 font-semibold gap-2">
            <Link href={user ? "/account" : "/login"}>
              {user ? "Go to your account" : "Sign in"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 py-2 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive ring-1 ring-destructive/20">
          <MailWarning className="h-7 w-7" />
        </span>
        <p className="font-heading text-lg font-bold text-foreground">
          We couldn&apos;t verify your email
        </p>
      </div>
      <AccountAlert tone="error">
        <span className="text-xs leading-relaxed">{message}</span>
      </AccountAlert>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Verification links expire after a short time. Sign in and request a new
        one from your account profile.
      </p>
      <Button asChild className="w-full h-11 font-semibold gap-2">
        <Link href={user ? "/account/profile" : "/login"}>
          {user ? "Open profile" : "Sign in"}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}