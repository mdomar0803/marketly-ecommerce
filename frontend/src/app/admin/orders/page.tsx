import type { Metadata } from "next";

import { OrdersManager } from "@/components/admin/orders-manager";

export const metadata: Metadata = {
  title: "Orders | Tanimshut Admin",
};

export default function AdminOrdersPage() {
  return <OrdersManager />;
}