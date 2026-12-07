import type { Metadata } from "next";

import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout | Marketly",
  description:
    "Choose a delivery address, review your order, and place it with the mock payment gateway.",
};

export default function CheckoutPage() {
  return <CheckoutView />;
}