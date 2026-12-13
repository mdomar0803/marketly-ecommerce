import {
  BadgePercent,
  RotateCcw,
  ShoppingBasket,
  TicketPercent,
  Truck,
  type LucideIcon,
} from "lucide-react";

import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";

const benefits: {
  title: string;
  description: string;
  icon: LucideIcon;
  tone: string;
}[] = [
  {
    title: "Best prices & offers",
    description: "Orders $50 or more",
    icon: BadgePercent,
    tone: "bg-primary/10 text-primary",
  },
  {
    title: "Free delivery",
    description: "24/7 amazing services",
    icon: Truck,
    tone: "bg-new/10 text-new",
  },
  {
    title: "Great daily deal",
    description: "When you sign up",
    icon: TicketPercent,
    tone: "bg-warning/10 text-warning",
  },
  {
    title: "Wide assortment",
    description: "Mega discounts",
    icon: ShoppingBasket,
    tone: "bg-primary/10 text-primary",
  },
  {
    title: "Easy returns",
    description: "Within 30 days",
    icon: RotateCcw,
    tone: "bg-new/10 text-new",
  },
];

export function HomeBenefits() {
  return (
    <section aria-label="Why shop with Marketly">
      <StaggerGroup className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <StaggerItem key={benefit.title} className="h-full">
              <div className="group flex h-full items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card">
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/5 transition-transform duration-300 group-hover:scale-110 dark:ring-white/10 ${benefit.tone}`}
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold text-foreground">
                    {benefit.title}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    </section>
  );
}
