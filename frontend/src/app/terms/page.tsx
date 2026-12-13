import type { Metadata } from "next";

import { TermsContent } from "@/components/legal/terms-content";

export const metadata: Metadata = {
  title: "Terms & Conditions | Tanimshut",
  description:
    "The terms that govern your use of Tanimshut, including orders, pricing, delivery, returns, and liability.",
};

export default function TermsPage() {
  return <TermsContent />;
}
