"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { ProductCard } from "@/components/product/product-card";
import { NoProducts } from "../product/no-products";
import { RootState } from "@/redux/store";
import { useGetProductsQuery } from "@/redux/services/productApi";
import { Product } from "@/lib/types/product";
import ProductTabsSkeleton from "../product/product-skeleton";
import { setFilters } from "@/redux/features/productFilterSlice";
import { Button } from "@/components/ui/button";
import { StaggerGroup, StaggerItem } from "@/components/motion/reveal";

/** Build the paginated shop URL, preserving a deep-linked category filter. */
function buildShopHref(target: number, category?: string | null) {
  const base = `/shop/${target}`;
  return category ? `${base}?category=${encodeURIComponent(category)}` : base;
}

export default function ShopProducts({
  initialCategory,
  page = 1,
}: {
  initialCategory?: string | null;
  page?: number;
}) {
  const dispatch = useDispatch();
  const router = useRouter();

  const filters = useSelector((state: RootState) => state.productFilter);

  useEffect(() => {
    // Deep links like /shop/1?category=fresh arrive before the filter slice is set.
    if (initialCategory) {
      dispatch(setFilters({ categories: [initialCategory] }));
    }
  }, [initialCategory, dispatch]);

  // The route (`/shop/[page]`) is the source of truth for pagination, so mirror
  // it into the filter slice. Any component reading `state.productFilter.page`
  // then sees the page that is actually on screen, and a reload keeps it.
  useEffect(() => {
    dispatch(setFilters({ page }));
  }, [page, dispatch]);

  const { currentData, isLoading, isFetching, isError, error } =
    useGetProductsQuery({ ...filters, page });

  const products: Product[] = currentData?.items || [];
  const totalItems = currentData?.total || 0;
  const limit = filters.limit || 20;

  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  // An out-of-range page (a stale bookmark, or filters that just narrowed the
  // result set) falls back to the last real page instead of an empty grid.
  useEffect(() => {
    if (currentData && page > totalPages) {
      router.replace(buildShopHref(totalPages, initialCategory));
    }
  }, [currentData, page, totalPages, initialCategory, router]);

  let errorMessage: string | null = null;
  if (isError && error) {
    errorMessage =
      "data" in error
        ? JSON.stringify((error as { data: unknown }).data)
        : "Failed to load products. Please try again later.";
  }

  // `currentData` is only set for the filters that are currently in flight.
  // While moving to another page (`data` would still hold the previous page's
  // results) show the skeleton instead of stale products.
  const showSkeleton =
    !errorMessage && !currentData && (isLoading || isFetching);

  return (
    <div className="relative min-h-[400px] flex flex-col justify-between">
      <div>
        {isFetching && !showSkeleton && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-[1px]">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        {showSkeleton ? (
          <ProductTabsSkeleton
            className="w-full"
            gridClassName="grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
          />
        ) : products.length === 0 && !errorMessage ? (
          <NoProducts description="There are no products available matching your criteria." />
        ) : (
          <StaggerGroup
            key={page}
            animateOnMount
            className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
          >
            {products.map((product) => (
              <StaggerItem key={product.id} className="h-full">
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>

      {!showSkeleton && totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between border-t pt-4">
          <p className="text-sm text-muted-foreground">
            Showing Page{" "}
            <span className="font-semibold text-foreground">{page}</span> of{" "}
            <span className="font-semibold text-foreground">{totalPages}</span>
          </p>

          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Button asChild variant="outline" size="sm">
                <Link href={buildShopHref(page - 1, initialCategory)}>
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
            )}

            <div className="hidden sm:flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (target) =>
                    target === 1 ||
                    target === totalPages ||
                    Math.abs(target - page) <= 1,
                )
                .map((target, index, array) => {
                  const showEllipsis =
                    index > 0 && target - array[index - 1] > 1;
                  return (
                    <div key={target} className="flex items-center">
                      {showEllipsis && (
                        <span className="px-2 text-muted-foreground">...</span>
                      )}
                      <Button
                        asChild
                        variant={page === target ? "default" : "outline"}
                        size="sm"
                        className="h-8 w-8 p-0"
                      >
                        <Link
                          href={buildShopHref(target, initialCategory)}
                          aria-current={page === target ? "page" : undefined}
                        >
                          {target}
                        </Link>
                      </Button>
                    </div>
                  );
                })}
            </div>

            {page < totalPages ? (
              <Button asChild variant="outline" size="sm">
                <Link href={buildShopHref(page + 1, initialCategory)}>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
