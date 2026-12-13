"use client";

import { usePathname } from "next/navigation";

/**
 * The storefront and the admin dashboard need different chrome.
 *
 * The header and footer are created by the server root layout and passed in as
 * slots, so this client component can skip them for `/admin` routes without
 * pulling the server-only footer data fetching into the client bundle.
 */
export function AppShell({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      {/*
        `isolate` gives the page content its own stacking context so a child's
        `z-index` (e.g. the price-range slider thumbs at `z-40`) can never paint
        above the sticky header (`z-30`). Portalled overlays (dialogs, menus,
        sheets) render into `body`, so they are unaffected.
      */}
      <main id="main-content" className="isolate flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
