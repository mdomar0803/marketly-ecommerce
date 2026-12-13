import type { Metadata } from "next";

import { ContactContent } from "@/components/contact/contact-content";

export const metadata: Metadata = {
  title: "Contact Us | Tanimshut",
  description:
    "Get in touch with Tanimshut for order support, product questions, returns, or partnership enquiries.",
};

export default function ContactUsPage() {
  return <ContactContent />;
}
