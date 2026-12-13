import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ShopProducts from "@/components/shop/shop-products";
import ShopSidebar from "@/components/shop/shop-sidebar";
import { Reveal } from "@/components/motion/reveal";

interface ShopPageProps {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ category?: string }>;
}

function parsePage(value: string): number | null {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : null;
}

export async function generateMetadata({
  params,
}: ShopPageProps): Promise<Metadata> {
  const { page } = await params;
  const pageNumber = parsePage(page) ?? 1;

  return {
    title:
      pageNumber > 1
        ? `Shop — Page ${pageNumber} | Marketly`
        : "Shop | Marketly",
    description:
      "Browse the full Marketly catalog. Filter by category and price to find fresh groceries and essentials.",
    alternates: { canonical: `/shop/${pageNumber}` },
  };
}

export default async function ShopPage({
  params,
  searchParams,
}: ShopPageProps) {
  const [{ page }, { category }] = await Promise.all([params, searchParams]);
  const pageNumber = parsePage(page);

  if (pageNumber === null) notFound();

  return (
    <div className="container flex flex-col gap-8 py-6 lg:py-10">
      <Reveal className="flex flex-col gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link href="/shop/1" className="transition-colors hover:text-primary">
            Shop
          </Link>
          {pageNumber > 1 && (
            <>
              <span aria-hidden>/</span>
              <span className="text-foreground">Page {pageNumber}</span>
            </>
          )}
        </nav>
        <div>
          <p className="eyebrow">Browse the market</p>
          <h1 className="mt-1 font-heading text-3xl font-bold tracking-tight text-foreground">
            All products
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Fresh groceries and everyday essentials from local vendors, ready to
            ship to your door.
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr]">
        <Reveal direction="right">
          <ShopSidebar />
        </Reveal>
        <Reveal delay={0.08}>
          <ShopProducts
            initialCategory={category ?? null}
            page={pageNumber}
          />
        </Reveal>
      </div>
    </div>
  );
}
