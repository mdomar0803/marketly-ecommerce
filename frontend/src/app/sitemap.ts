import type { MetadataRoute } from "next";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

const staticRoutes = [
  { path: "", priority: 1 },
  { path: "/shop/1", priority: 0.9 },
  { path: "/about-us", priority: 0.6 },
  { path: "/contact-us", priority: 0.6 },
  { path: "/faq", priority: 0.5 },
  { path: "/returns", priority: 0.4 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route.priority,
  }));

  try {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
    ).replace(/\/$/, "");

    const response = await fetch(
      `${apiBase}/api/products/search?limit=100&page=1`,
      { cache: "no-store" },
    );

    if (response.ok) {
      const data = (await response.json()) as {
        items?: { slug?: string }[];
      };

      for (const product of data.items ?? []) {
        if (!product?.slug) continue;
        entries.push({
          url: `${baseUrl}/products/${product.slug}`,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // The API may be unreachable at build time; fall back to static routes.
  }

  return entries;
}