import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import type { HomePageData } from "@/lib/types/home";

export const homeApi = createApi({
  reducerPath: "homeApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000",
  }),
  keepUnusedDataFor: 300,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getHomePage: builder.query<HomePageData, void>({
      query: () => "/api/home",
    }),
  }),
});

export const { useGetHomePageQuery } = homeApi;
