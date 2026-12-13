"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  ClipboardList,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Store,
  Tags,
  Truck,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { Reveal } from "@/components/motion/reveal";

const navItems = [
  {
    href: "/admin",
    label: "Overview",
    description: "Store health and quick actions",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/orders",
    label: "Orders",
    description: "Fulfilment board and shipping updates",
    icon: ClipboardList,
  },
  {
    href: "/admin/payments",
    label: "Payments",
    description: "Every payment across the store",
    icon: CreditCard,
  },
  {
    href: "/admin/products",
    label: "Products",
    description: "Create, edit and remove catalog items",
    icon: Package,
  },
  {
    href: "/admin/categories",
    label: "Categories",
    description: "Organize the product catalog",
    icon: Tags,
  },
  {
    href: "/admin/shipping",
    label: "Shipping",
    description: "Update order fulfilment status",
    icon: Truck,
  },
  {
    href: "/admin/settings",
    label: "Settings",
    description: "Account and admin API access",
    icon: Settings,
  },
];

function getPageMeta(pathname: string) {
  const exact = navItems.find((item) => item.href === pathname);
  if (exact) return exact;

  const nested = navItems.find(
    (item) => item.href !== "/admin" && pathname.startsWith(`${item.href}/`),
  );

  return nested ?? navItems[0];
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
        <Store className="size-5" />
      </span>
      <div className="leading-tight">
        <p className="font-heading text-lg font-bold tracking-tight text-secondary-foreground">
          Marketly
        </p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary-foreground/50">
          Admin console
        </p>
      </div>
    </div>
  );
}

function SidebarNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1 px-3" aria-label="Admin">
      <p className="px-3 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary-foreground/40">
        Workspace
      </p>
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                : "text-secondary-foreground/65 hover:bg-white/5 hover:text-secondary-foreground",
            )}
          >
            <Icon
              className={cn(
                "size-4.5 shrink-0 transition-colors",
                active
                  ? "text-primary-foreground"
                  : "text-secondary-foreground/45 group-hover:text-primary",
              )}
            />
            <span className="truncate">{item.label}</span>
            {active && <ChevronRight className="ml-auto size-4 opacity-70" />}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({
  name,
  email,
  onLogout,
}: {
  name: string;
  email: string;
  onLogout: () => void;
}) {
  return (
    <div className="mt-auto space-y-3 border-t border-white/10 p-4">
      <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary ring-1 ring-primary/30">
            {initials(name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-secondary-foreground">
              {name}
            </p>
            <p className="truncate text-[11px] text-secondary-foreground/50">
              {email}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Link
            href="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-white/5 px-2 py-1.5 text-[11px] font-semibold text-secondary-foreground/70 transition-colors hover:bg-white/10 hover:text-secondary-foreground"
          >
            <ExternalLink className="size-3" />
            Storefront
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-white/5 px-2 py-1.5 text-[11px] font-semibold text-secondary-foreground/70 transition-colors hover:bg-destructive/20 hover:text-red-300"
          >
            <LogOut className="size-3" />
            Sign out
          </button>
        </div>
      </div>
      <p className="px-1 text-center text-[10px] font-medium uppercase tracking-wider text-secondary-foreground/30">
        Marketly commerce suite
      </p>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? "/admin";
  const meta = getPageMeta(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  const handleLogout = () => {
    void logout();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Checking your session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user.is_admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/40 p-6">
        <Card className="w-full max-w-md p-8 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldCheck className="size-7" />
          </span>
          <h1 className="mt-4 font-heading text-xl font-bold text-foreground">
            Admin access required
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
            You are signed in as {user.email}, but this account does not have
            administrator permissions.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href="/">Back to storefront</Link>
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-secondary text-secondary-foreground lg:flex">
        <div className="px-5 py-6">
          <Logo />
        </div>
        <SidebarNav pathname={pathname} />
        <SidebarFooter
          name={user.name}
          email={user.email}
          onLogout={handleLogout}
        />
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open admin menu"
                  className="flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted lg:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex w-72 flex-col border-none bg-secondary p-0 text-secondary-foreground sm:max-w-xs"
              >
                <SheetHeader className="px-5 py-6">
                  <SheetTitle className="sr-only">Admin navigation</SheetTitle>
                  <Logo />
                </SheetHeader>
                <div className="flex-1 overflow-y-auto">
                  <SidebarNav
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
                <SidebarFooter
                  name={user.name}
                  email={user.email}
                  onLogout={handleLogout}
                />
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-heading text-sm font-bold text-foreground sm:text-base">
                  {meta.label}
                </h2>
                <span className="hidden rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary ring-1 ring-primary/20 sm:inline-flex">
                  Admin
                </span>
              </div>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {meta.description}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
              <Link
                href="/"
                className="hidden items-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:flex"
              >
                <ExternalLink className="size-3.5" />
                View store
              </Link>
              <ThemeToggle />
              <span className="hidden h-6 w-px bg-border sm:block" />
              <div className="flex items-center gap-2.5 pl-1">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-1 ring-primary/20">
                  {initials(user.name)}
                </span>
                <div className="hidden leading-tight md:block">
                  <p className="max-w-40 truncate text-xs font-semibold text-foreground">
                    {user.name}
                  </p>
                  <p className="max-w-40 truncate text-[10px] text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <Reveal className="mx-auto w-full max-w-[1400px]">{children}</Reveal>
        </main>

        <footer className="border-t border-border px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-2 text-[11px] text-muted-foreground sm:flex-row">
            <p>Marketly admin console</p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-primary" />
              Signed in as {user.email}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
