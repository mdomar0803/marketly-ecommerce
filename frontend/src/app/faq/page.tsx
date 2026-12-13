import type { Metadata } from "next";

import { FaqContent } from "@/components/faq/faq-content";

export const metadata: Metadata = {
  title: "FAQ | Tanimshut",
  description:
    "Answers about Tanimshut delivery, returns, payments, accounts, and the products we source from trusted brands.",
};

export default function FaqPage() {
  return <FaqContent />;
}
