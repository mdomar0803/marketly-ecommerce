import type { Metadata } from "next";

import { AddressesView } from "@/components/account/addresses-view";

export const metadata: Metadata = {
  title: "Addresses | Tanimshut Account",
  description: "Manage the delivery addresses used at checkout.",
};

export default function AccountAddressesPage() {
  return <AddressesView />;
}
