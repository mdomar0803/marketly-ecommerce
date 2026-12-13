import type { Metadata } from "next";

import { PaymentsView } from "@/components/account/payments-view";

export const metadata: Metadata = {
  title: "Payments | Tanimshut Account",
  description:
    "Review every payment on your Tanimshut account, including gateway status and receipt references.",
};

export default function AccountPaymentsPage() {
  return <PaymentsView />;
}