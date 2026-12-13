import Link from "next/link";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Reset Password"
      subtitle="Choose a new password for your Tanimshut account"
      footer={
        <p className="text-xs text-center text-muted-foreground">
          Need a fresh link?{" "}
          <Link
            href="/forgot-password"
            className="text-primary font-bold hover:underline"
          >
            Request one
          </Link>
        </p>
      }
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}