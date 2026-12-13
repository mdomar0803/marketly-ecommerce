import type { Metadata } from "next";

import { SecurityView } from "@/components/account/security-view";

export const metadata: Metadata = {
  title: "Security | Tanimshut Account",
  description: "Change your password and review session security.",
};

export default function AccountSecurityPage() {
  return <SecurityView />;
}
