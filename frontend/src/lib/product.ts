import type { Product } from "@/lib/types/product";

/** Percentage off when a product carries a higher compare-at price. */
export function getDiscountPercent(
  price: number,
  originalPrice?: number | null,
): number | null {
  if (!originalPrice || originalPrice <= price) return null;

  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getCategoryLabel(product: Product): string {
  return product.categories?.map((category) => category.name).join(", ") ?? "";
}

/** Sales progress used by the "Daily Best Sells" cards. */
export function getSoldProgress(
  soldCount?: number,
  stockQuantity?: number,
): { percent: number; total: number; sold: number } {
  const sold = Math.max(0, soldCount ?? 0);
  const stock = Math.max(0, stockQuantity ?? 0);
  const total = sold + stock;

  return {
    sold,
    total,
    percent: total > 0 ? Math.round((sold / total) * 100) : 0,
  };
}
