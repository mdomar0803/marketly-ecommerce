import type { Metadata } from "next";

import { AboutContent } from "@/components/about/about-content";

export const metadata: Metadata = {
  title: "About Us | Tanimshut",
  description:
    "Learn how Tanimshut brings fashion, electronics, and everyday essentials together — trusted brands, fair prices, and fast delivery.",
};

export default function AboutUsPage() {
  return <AboutContent />;
}
