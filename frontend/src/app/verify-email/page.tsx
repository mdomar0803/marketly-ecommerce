import Link from "next/link";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { VerifyEmailView } from "@/components/auth/verify-email-view";

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title="Verify Email"
      subtitle="Confirming your email address with Marketly"
      footer={
        <p className="text-xs text-center text-muted-foreground">
          Not your account?{" "}
          <Link href="/login" className="text-primary font-bold hover:underline">
            Sign in instead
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
        <VerifyEmailView />
      </Suspense>
    </AuthCard>
  );
}