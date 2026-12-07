"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowRight, Loader2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AccountAlert } from "@/components/account/ui";
import { sendPasswordResetEmail } from "@/lib/account-api";
import { getApiErrorMessage } from "@/lib/api-error";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
});

type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotPasswordData) => {
    setServerError(null);

    try {
      await sendPasswordResetEmail(data.email.trim());
      setSentTo(data.email.trim());
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          "We could not send the reset email. Please try again.",
        ),
      );
    }
  };

  if (sentTo) {
    return (
      <div className="space-y-4">
        <AccountAlert tone="success">
          <p className="text-sm font-semibold">Check your inbox</p>
          <p className="mt-1 text-xs leading-relaxed">
            If an account exists for{" "}
            <span className="font-semibold">{sentTo}</span>, we&apos;ve sent a
            password reset link. It expires soon, so use it promptly.
          </p>
        </AccountAlert>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Heads up: the backend currently prints the reset link in its console
          instead of sending mail.
        </p>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => setSentTo(null)}
        >
          Use a different email
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {serverError && <AccountAlert tone="error">{serverError}</AccountAlert>}

      <div className="space-y-2">
        <Label
          htmlFor="email"
          className="text-xs font-semibold uppercase text-muted-foreground"
        >
          Email address
        </Label>
        <div className="relative group flex items-center">
          <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
            <Mail className="h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          </div>
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            autoComplete="email"
            {...register("email")}
            className="pl-10 h-11 border-border/80 focus-visible:ring-primary/40 focus-visible:border-primary transition-all"
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 font-semibold gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all text-base mt-2"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            Send reset link
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}