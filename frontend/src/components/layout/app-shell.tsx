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
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
