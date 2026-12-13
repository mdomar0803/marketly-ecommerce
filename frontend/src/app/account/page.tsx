import type { Metadata } from "next";

import { AccountOverview } from "@/components/account/overview";

export const metadata: Metadata = {
  title: "Overview | Tanimshut Account",
};

export default function AccountOverviewPage() {
  return <AccountOverview />;
}
