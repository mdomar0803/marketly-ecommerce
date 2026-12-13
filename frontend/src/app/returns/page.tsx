import type { Metadata } from "next";

import { ReturnsContent } from "@/components/legal/returns-content";

export const metadata: Metadata = {
  title: "Return Policy | Tanimshut",
  description:
    "Return eligibility, timelines, and refund process for Tanimshut orders.",
};

export default function ReturnsPage() {
  return <ReturnsContent />;
}
