"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowRight, Check, Loader2, Lock, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AccountAlert } from "@/components/account/ui";
import { verifyPasswordResetToken } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[a-z]/, "Include at least one lowercase letter")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetPasswordData = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [success, setSuccess] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const newPassword = useWatch({ control, name: "newPassword" }) ?? "";
  const requirements = [
    { label: "At least 8 characters", met: newPassword.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(newPassword) },
    { label: "One lowercase letter", met: /[a-z]/.test(newPassword) },
    { label: "One number", met: /\d/.test(newPassword) },
  ];

  const onSubmit = async (data: ResetPasswordData) => {
    if (!token) return;

    setServerError(null);

    try {
      const response = await verifyPasswordResetToken(token, data.newPassword);
      setSuccess(
        response?.msg ??
          "Your password has been reset. You can now sign in with your new password.",
      );
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          "This reset link may be invalid or expired. Request a new one.",
        ),
      );
    }
  };

  if (!token) {
    return (
      <AccountAlert tone="error">
        <p className="text-sm font-semibold">This reset link is invalid</p>
        <p className="mt-1 text-xs leading-relaxed">
          It is missing its token. Request a new link from the{" "}
          <Link
            href="/forgot-password"
            className="font-semibold underline underline-offset-2"
          >
            forgot password
          </Link>{" "}
          page.
        </p>
      </AccountAlert>
    );
  }

  if (success) {
    return (
      <div className="space-y-4">
        <AccountAlert tone="success">
          <p className="text-sm font-semibold">Password updated</p>
          <p className="mt-1 text-xs leading-relaxed">{success}</p>
        </AccountAlert>
        <Button asChild className="w-full h-11 font-semibold gap-2">
          <Link href="/login">
            Back to sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && <AccountAlert tone="error">{serverError}</AccountAlert>}

      <div className="space-y-2">
        <Label
          htmlFor="new-password"
          className="text-xs font-semibold uppercase text-muted-foreground"
        >
          New password
        </Label>
        <div className="relative group flex items-center">
          <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
            <Lock className="h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          </div>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            {...register("newPassword")}
            aria-invalid={Boolean(errors.newPassword)}
            className="pl-10 h-11 border-border/80 focus-visible:ring-primary/40 focus-visible:border-primary transition-all"
          />
        </div>
        {errors.newPassword && (
          <p className="text-xs text-destructive">
            {errors.newPassword.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label
          htmlFor="confirm-password"
          className="text-xs font-semibold uppercase text-muted-foreground"
        >
          Confirm new password
        </Label>
        <div className="relative group flex items-center">
          <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
            <ShieldCheck className="h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          </div>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat the new password"
            {...register("confirmPassword")}
            aria-invalid={Boolean(errors.confirmPassword)}
            className="pl-10 h-11 border-border/80 focus-visible:ring-primary/40 focus-visible:border-primary transition-all"
          />
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <div className="rounded-lg border border-border bg-muted/30 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Password checklist
        </p>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {requirements.map((item) => (
            <li
              key={item.label}
              className={cn(
                "flex items-center gap-2 text-xs",
                item.met ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full ring-1",
                  item.met
                    ? "bg-primary/10 ring-primary/30"
                    : "bg-muted ring-border",
                )}
              >
                <Check
                  className={cn(
                    "size-2.5",
                    item.met ? "opacity-100" : "opacity-30",
                  )}
                />
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 font-semibold gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all text-base mt-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Updating password...
          </>
        ) : (
          <>
            Set new password
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}