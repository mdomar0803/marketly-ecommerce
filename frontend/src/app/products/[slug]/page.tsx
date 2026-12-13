import type { Metadata } from "next";

import ProductDetailPage from "@/components/product/product-detail-page";
import type { Product } from "@/lib/types/product";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/products/${encodeURIComponent(slug)}`,
      { cache: "no-store" },
    );

    if (!response.ok) return null;

    return (await response.json()) as Product;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug);

  if (!product) {
    return {
      title: "Product not found | Tanimshut",
      robots: { index: false, follow: true },
    };
  }

  const description =
    product.description?.slice(0, 160) ??
    "Shop this product on Tanimshut with fast delivery.";

  return {
    title: `${product.title} | Tanimshut`,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.title,
      description,
      type: "website",
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <ProductDetailPage slug={slug} />;
}