import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { PromoBanners } from "@/components/home/promo-banners";
import { PopularProducts } from "@/components/home/popular-products";
import { DailyBestSells } from "@/components/home/daily-best-sells";
import { DealsOfTheDay } from "@/components/home/deals-of-the-day";
import { ProductHighlights } from "@/components/home/product-highlights";
import { HomeBenefits } from "@/components/home/home-benefits";
import { homeApi } from "@/redux/services/homeApi";
import { makeStore } from "@/redux/store";
import type { HomePageData } from "@/lib/types/home";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tanimshut | Fashion, Electronics & Lifestyle",
  description:
    "Shop fashion, electronics, and everyday essentials with fast delivery from Tanimshut.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const store = makeStore();

  let data: HomePageData | null = null;

  try {
    const result = await store.dispatch(
      homeApi.endpoints.getHomePage.initiate(),
    );
    data = result.data ?? null;
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <div className="container flex flex-col items-center justify-center gap-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-bold text-foreground">
          We couldn&apos;t load the storefront
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          The catalog service is not responding right now. Please try again in
          a moment or browse the shop.
        </p>
        <Button asChild>
          <Link href="/shop">Browse the shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container flex flex-col gap-10 py-6 lg:gap-14 lg:py-10">
      <HeroCarousel />
      <FeaturedCategories categories={data.featured_categories} />
      <PromoBanners />
      <PopularProducts
        products={data.popular_products}
        categories={data.featured_categories}
      />
      <DailyBestSells
        products={data.daily_best_sells}
        categories={data.featured_categories}
      />
      <DealsOfTheDay products={data.deals_of_the_day} />
      <ProductHighlights data={data} />
      <HomeBenefits />
    </div>
  );
}
