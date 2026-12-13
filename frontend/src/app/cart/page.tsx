import type { Metadata } from "next";

import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Shopping Cart | Tanimshut",
  description:
    "Review the items saved to your Tanimshut cart, update quantities, and continue to checkout.",
};

export default function CartPage() {
  return <CartView />;
}
