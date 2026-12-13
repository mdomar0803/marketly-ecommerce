import type { Metadata } from "next";

import { ShippingManager } from "@/components/admin/shipping-manager";

export const metadata: Metadata = {
  title: "Shipping | Tanimshut Admin",
};

export default function AdminShippingPage() {
  return <ShippingManager />;
}
