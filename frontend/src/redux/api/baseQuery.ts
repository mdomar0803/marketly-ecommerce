import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Absolute origin of the FastAPI backend. Only server-side code (server
// components, metadata, sitemap) can rely on it: `fetch` needs an absolute URL
// there.
export const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

// In the browser, catalog reads go to this app's own origin and are proxied to
// the API by the `rewrites` entry in next.config.ts — the same path axios uses
// for auth/cart/admin calls. Hitting the API origin directly makes every
// request depend on the deployed origin being present in the backend
// `CORS_ORIGINS` allow-list (and on the public URL being correct at build
// time); when either is off, the browser blocks the response and the admin
// console shows "Could not load the catalog overview."
const baseUrl = typeof window === "undefined" ? apiBaseUrl : "";

export const baseQuery = fetchBaseQuery({ baseUrl });
