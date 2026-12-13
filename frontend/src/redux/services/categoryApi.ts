import { Category } from "@/lib/types/category";
import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "../api/baseQuery";

export const categoryApi = createApi({
  reducerPath: "categoryApi",
  baseQuery,
  keepUnusedDataFor: 600,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getCategories: builder.query<Category[], void>({
      query: () => `/api/products/category`,
    }),
  }),
});

export const { useGetCategoriesQuery } = categoryApi;
