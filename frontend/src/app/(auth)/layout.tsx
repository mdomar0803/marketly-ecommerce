import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account | Tanimshut",
  description:
    "Sign in, create an account, or recover access to your Tanimshut account.",
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}