import Link from "next/link";
import { Coffee, ShoppingBasket, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";

const banners = [
  {
    title: "Everyday essentials, delivered fast",
    copy: "Stock up on the products you reach for most.",
    href: "/shop",
    icon: Sprout,
    background: "bg-[#f7efe2] dark:bg-[#2a2418]",
    iconClassName: "text-[#a97c3f] dark:text-[#d9b477]",
  },
  {
    title: "Make your home work better",
    copy: "Bright ideas and everyday upgrades for every room.",
    href: "/shop?category=home-kitchen",
    icon: Coffee,
    background: "bg-[#fbeaee] dark:bg-[#2a1a20]",
    iconClassName: "text-[#b45c73] dark:text-[#e29bb0]",
  },
  {
    title: "The best products, all in one place",
    copy: "Handpicked favorites across every category.",
    href: "/shop",
    icon: ShoppingBasket,
    background: "bg-[#e9f1f8] dark:bg-[#16242e]",
    iconClassName: "text-[#4b7ea6] dark:text-[#8cc2e8]",
  },
];

export function PromoBanners() {
  return (
    <section
      aria-label="Featured promotions"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {banners.map((banner) => {
        const Icon = banner.icon;

        return (
          <div
            key={banner.title}
            className={`relative flex min-h-[190px] flex-col justify-center overflow-hidden rounded-xl p-6 sm:p-7 ${banner.background}`}
          >
            <div className="relative z-10 max-w-[72%]">
              <h3 className="font-heading text-xl font-bold leading-snug text-foreground">
                {banner.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {banner.copy}
              </p>
              <Button asChild size="sm" className="mt-5">
                <Link href={banner.href}>Shop Now</Link>
              </Button>
            </div>

            <Icon
              aria-hidden="true"
              strokeWidth={1.15}
              className={`absolute -bottom-6 -right-5 size-40 rotate-[-12deg] opacity-35 ${banner.iconClassName}`}
            />
          </div>
        );
      })}
    </section>
  );
}
