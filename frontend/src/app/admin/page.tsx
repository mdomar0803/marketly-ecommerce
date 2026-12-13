import type { Metadata } from "next";

import { AdminOverview } from "@/components/admin/overview";

export const metadata: Metadata = {
  title: "Overview | Tanimshut Admin",
};

export default function AdminOverviewPage() {
  return <AdminOverview />;
}
