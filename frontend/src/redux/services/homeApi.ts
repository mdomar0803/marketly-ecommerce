import { createApi } from "@reduxjs/toolkit/query/react";

import type { HomePageData } from "@/lib/types/home";
import { baseQuery } from "../api/baseQuery";

export const homeApi = createApi({
  reducerPath: "homeApi",
  baseQuery,
  keepUnusedDataFor: 300,
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getHomePage: builder.query<HomePageData, void>({
      query: () => "/api/home",
    }),
  }),
});

export const { useGetHomePageQuery } = homeApi;
