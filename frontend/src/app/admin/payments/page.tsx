import type { Metadata } from "next";

import { PaymentsManager } from "@/components/admin/payments-manager";

export const metadata: Metadata = {
  title: "Payments | Tanimshut Admin",
};

export default function AdminPaymentsPage() {
  return <PaymentsManager />;
}