import { Product } from "@/lib/types/product";
import { createApi } from "@reduxjs/toolkit/query/react";
import { ProductFilterQueryParams } from "../features/productFilterSlice";
import { baseQuery } from "../api/baseQuery";

export interface ProductApiResponse {
  total: number;
  page: number;
  limit: number;
  items: Product[];
}

export const productApi = createApi({
  reducerPath: "productApi",
  baseQuery,
  keepUnusedDataFor: 300,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getProducts: builder.query<
      ProductApiResponse,
      ProductFilterQueryParams | void
    >({
      query: (filters = {}) => {
        const {
          categories,
          title,
          description,
          minPrice,
          maxPrice,
          limit = 20,
          page = 1,
        } = filters || {};

        const queryParams = new URLSearchParams();

        const validCategories = categories?.filter(
          (cat: string) => cat && cat !== "all",
        );
        if (validCategories && validCategories.length > 0) {
          validCategories.forEach((cat: string) =>
            queryParams.append("categories", cat),
          );
        }

        if (title?.trim()) queryParams.append("title", title.trim());
        if (description?.trim())
          queryParams.append("description", description.trim());
        if (minPrice !== undefined && String(minPrice) !== "")
          queryParams.append("min_price", minPrice.toString());
        if (maxPrice !== undefined && String(maxPrice) !== "")
          queryParams.append("max_price", maxPrice.toString());

        queryParams.append("limit", limit.toString());
        queryParams.append("page", page.toString());

        return `/api/products/search?${queryParams.toString()}`;
      },
    }),
    getProductBySlug: builder.query<Product, string>({
      query: (slug: string) => `/api/products/${slug}`,
    }),
  }),
});

export const {
  useGetProductsQuery,
  useLazyGetProductsQuery,
  useGetProductBySlugQuery,
} = productApi;
