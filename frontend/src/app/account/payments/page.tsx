import type { Metadata } from "next";

import { PaymentsView } from "@/components/account/payments-view";

export const metadata: Metadata = {
  title: "Payments | Marketly Account",
  description:
    "Review every payment on your Marketly account, including gateway status and receipt references.",
};

export default function AccountPaymentsPage() {
  return <PaymentsView />;
}