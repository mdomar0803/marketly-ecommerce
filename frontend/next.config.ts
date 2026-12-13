import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

type RemotePatterns = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>;

// Product images are served by the API under `/media`, so the API origin must
// be allowed by `next/image` even though the browser calls the app's own
// origin. Derive it from the configured base URL so a deployment host never
// needs a code change.
function apiImagePattern(): RemotePatterns[number] | null {
  try {
    const { protocol, hostname, port } = new URL(apiBaseUrl);
    return {
      protocol: protocol.replace(":", "") as "http" | "https",
      hostname,
      ...(port ? { port } : {}),
    };
  } catch {
    return null;
  }
}

const remotePatterns: RemotePatterns = [
  {
    protocol: "https",
    hostname: "picsum.photos",
  },
  {
    protocol: "https",
    hostname: "loremflickr.com",
  },
  {
    protocol: "https",
    hostname: "placehold.co",
  },
  {
    protocol: "https",
    hostname: "via.placeholder.com",
  },
  {
    protocol: "https",
    hostname: "example.com",
  },
  {
    protocol: "http",
    hostname: "localhost",
    port: "8000",
  },
  {
    protocol: "http",
    hostname: "127.0.0.1",
    port: "8000",
  },
];

const apiPattern = apiImagePattern();
if (
  apiPattern &&
  !remotePatterns.some(
    (pattern) =>
      pattern.hostname === apiPattern.hostname &&
      (pattern.port ?? "") === (apiPattern.port ?? ""),
  )
) {
  remotePatterns.push(apiPattern);
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Auth cookies are HTTP-only and set by the API. When the storefront and the
  // API are on different sites, browsers drop those cookies (third-party cookie
  // policies), so the app proxies `/api/*` through its own origin and the
  // cookies become first-party. Server-side fetches and images keep talking to
  // the API directly.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
    ];
  },
  async redirects() {
    // The shop is paginated under `/shop/[page]` so a reload preserves the page
    // the visitor was on. Canonicalise the un-versioned `/shop` entry point to
    // page 1; query strings (e.g. `?category=fresh`) are passed through.
    return [
      {
        source: "/shop",
        destination: "/shop/1",
        permanent: false,
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;