"use client";

import { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AccountAlert,
  AccountPageHeader,
  AccountSection,
  StatusPill,
} from "@/components/account/ui";
import { useAuth } from "@/context/auth-context";
import { changeAccountPassword } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";

const passwordSchema = z
  .object({
    oldPassword: z.string().min(1, "Enter your current password"),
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

type PasswordFormData = z.infer<typeof passwordSchema>;

export function SecurityView() {
  const { logout } = useAuth();
  const [showPasswords, setShowPasswords] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = useWatch({ control, name: "newPassword" }) ?? "";
  const requirements = [
    { label: "At least 8 characters", met: newPassword.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(newPassword) },
    { label: "One lowercase letter", met: /[a-z]/.test(newPassword) },
    { label: "One number", met: /\d/.test(newPassword) },
  ];

  const onSubmit = async (data: PasswordFormData) => {
    setServerError(null);
    setSuccess(null);

    try {
      const response = await changeAccountPassword(
        data.oldPassword,
        data.newPassword,
      );
      setSuccess(response?.message ?? "Password changed successfully.");
      reset();
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          "We could not change your password. Check your current password and try again.",
        ),
      );
    }
  };

  return (
    <div className="space-y-6">
      <AccountPageHeader
        eyebrow="Account"
        title="Security"
        description="Change your password and review how your Tanimshut session is protected."
      />

      {success && (
        <AccountAlert tone="success">
          <div className="flex items-start justify-between gap-3">
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </AccountAlert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <AccountSection
          className="lg:col-span-2"
          title="Change password"
          description="Use a mix of upper and lower case letters and at least one number."
          icon={KeyRound}
          action={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowPasswords((value) => !value)}
            >
              {showPasswords ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
              {showPasswords ? "Hide" : "Show"}
            </Button>
          }
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <AccountAlert tone="error">{serverError}</AccountAlert>}

            <div className="space-y-2">
              <Label htmlFor="old-password">Current password</Label>
              <Input
                id="old-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your current password"
                {...register("oldPassword")}
                aria-invalid={Boolean(errors.oldPassword)}
              />
              {errors.oldPassword && (
                <p className="text-xs text-destructive">
                  {errors.oldPassword.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  {...register("newPassword")}
                  aria-invalid={Boolean(errors.newPassword)}
                />
                {errors.newPassword && (
                  <p className="text-xs text-destructive">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input
                  id="confirm-password"
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat the new password"
                  {...register("confirmPassword")}
                  aria-invalid={Boolean(errors.confirmPassword)}
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-destructive">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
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

            <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Lock className="size-4" />
                )}
                Update password
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => reset()}
                disabled={isSubmitting}
              >
                Clear
              </Button>
            </div>
          </form>
        </AccountSection>

        <div className="space-y-6">
          <AccountSection
            title="Session security"
            description="How your login is kept safe."
            icon={ShieldCheck}
          >
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Access token</dt>
                <dd>
                  <StatusPill tone="success" withDot>
                    1 day
                  </StatusPill>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Refresh token</dt>
                <dd>
                  <StatusPill tone="success" withDot>
                    7 days
                  </StatusPill>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Cookie mode</dt>
                <dd className="font-medium text-foreground">HTTP-only</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Tokens are rotated automatically when a request returns 401, so you
              stay signed in without exposing credentials to JavaScript.
            </p>

            <Button
              variant="outline"
              className="mt-4 w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => void logout()}
            >
              <LogOut className="size-4" />
              Sign out of this device
            </Button>
          </AccountSection>

          <AccountSection
            title="Password tips"
            description="Keep your account hard to guess."
            icon={Lock}
          >
            <ul className="space-y-3 text-xs leading-relaxed text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                Never reuse your Tanimshut password on other sites.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                Avoid names, birthdays, or simple sequences.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                Sign out of shared devices when you are done shopping.
              </li>
            </ul>
          </AccountSection>
        </div>
      </div>
    </div>
  );
}
