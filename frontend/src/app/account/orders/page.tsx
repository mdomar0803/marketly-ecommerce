import type { Metadata } from "next";

import { OrdersView } from "@/components/account/orders-view";

export const metadata: Metadata = {
  title: "My Orders | Tanimshut Account",
  description: "Track deliveries, open receipts, and cancel pending orders.",
};

export default function AccountOrdersPage() {
  return <OrdersView />;
}
