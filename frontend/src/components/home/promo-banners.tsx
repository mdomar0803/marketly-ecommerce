import Link from "next/link";
import { Coffee, ShoppingBasket, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";

const banners = [
  {
    title: "Everyday essentials, delivered fast",
    copy: "Stock up on the products you reach for most.",
    href: "/shop",
    icon: Sprout,
    background:
      "bg-gradient-to-br from-[#fdf6e8] to-[#f4e5c6] dark:from-[#2a2418] dark:to-[#201a10]",
    iconClassName: "text-[#c08a3e] dark:text-[#d9b477]",
  },
  {
    title: "Make your home work better",
    copy: "Bright ideas and everyday upgrades for every room.",
    href: "/shop?category=home-kitchen",
    icon: Coffee,
    background:
      "bg-gradient-to-br from-[#fdeef1] to-[#f7dae3] dark:from-[#2a1a20] dark:to-[#20131a]",
    iconClassName: "text-[#c0617a] dark:text-[#e29bb0]",
  },
  {
    title: "The best products, all in one place",
    copy: "Handpicked favorites across every category.",
    href: "/shop",
    icon: ShoppingBasket,
    background:
      "bg-gradient-to-br from-[#eaf3fb] to-[#d3e5f5] dark:from-[#16242e] dark:to-[#101a22]",
    iconClassName: "text-[#4b7ea6] dark:text-[#8cc2e8]",
  },
];

export function PromoBanners() {
  return (
    <section aria-label="Featured promotions">
      <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {banners.map((banner) => {
          const Icon = banner.icon;

          return (
            <StaggerItem key={banner.title} className="h-full">
              <div
                className={`group relative flex h-full min-h-[190px] flex-col justify-center overflow-hidden rounded-2xl p-6 shadow-soft ring-1 ring-inset ring-black/5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card sm:p-7 dark:ring-white/5 ${banner.background}`}
              >
                <div className="relative z-10 max-w-[72%]">
                  <h3 className="font-heading text-xl font-bold leading-snug text-foreground">
                    {banner.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {banner.copy}
                  </p>
                  <Button asChild size="sm" className="mt-5 shadow-sm">
                    <Link href={banner.href}>Shop Now</Link>
                  </Button>
                </div>

                <Icon
                  aria-hidden="true"
                  strokeWidth={1.15}
                  className={`absolute -bottom-6 -right-5 size-40 rotate-[-12deg] opacity-35 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${banner.iconClassName}`}
                />
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
