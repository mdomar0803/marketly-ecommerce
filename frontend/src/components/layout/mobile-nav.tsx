"use client";

import Link from "next/link";
import { LayoutDashboard, Loader2, Menu, Package, UserRound } from "lucide-react";

import { mainNavLinks } from "@/lib/types/nav-links";
import { useAuth } from "@/context/auth-context";
import { useGetCategoriesQuery } from "@/redux/services/categoryApi";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

export function MobileNav() {
  const { user } = useAuth();
  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useGetCategoriesQuery();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="flex size-10 items-center justify-center rounded-md text-foreground lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>

      <SheetContent side="left" className="w-[85%] overflow-y-auto sm:max-w-xs">
        <SheetHeader>
          <SheetTitle>
            <span className="font-heading text-xl font-bold text-primary">Nest</span>
          </SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-1">
          {mainNavLinks.map((link) => (
            <SheetClose asChild key={link.label}>
              <Link
                href={link.href}
                className="rounded-md px-2 py-2.5 font-heading text-sm font-bold text-foreground transition-colors hover:bg-muted"
              >
                {link.label}
              </Link>
            </SheetClose>
          ))}
        </nav>

        {user?.is_admin && (
          <>
            <Separator />
            <SheetClose asChild>
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-md bg-primary/10 px-2 py-2.5 font-heading text-sm font-bold text-primary transition-colors hover:bg-primary/15"
              >
                <LayoutDashboard className="size-4" />
                Admin Dashboard
              </Link>
            </SheetClose>
          </>
        )}

        {user && (
          <>
            {!user.is_admin && <Separator />}
            <SheetClose asChild>
              <Link
                href="/account"
                className="flex items-center gap-2 rounded-md bg-primary/10 px-2 py-2.5 font-heading text-sm font-bold text-primary transition-colors hover:bg-primary/15"
              >
                <UserRound className="size-4" />
                My Account
              </Link>
            </SheetClose>
            <SheetClose asChild>
              <Link
                href="/account/orders"
                className="flex items-center gap-2 rounded-md px-2 py-2.5 font-heading text-sm font-bold text-foreground transition-colors hover:bg-muted"
              >
                <Package className="size-4 text-primary" />
                My Orders
              </Link>
            </SheetClose>
          </>
        )}

        <Separator />

        <div>
          <h4 className="mb-2 font-heading text-sm font-bold text-foreground">
            Shop by category
          </h4>
          {categoriesLoading ? (
            <p className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading categories…
            </p>
          ) : categoriesError ? (
            <p className="px-2 py-2 text-sm text-destructive">
              Could not load categories.
            </p>
          ) : categories.length === 0 ? (
            <p className="px-2 py-2 text-sm text-muted-foreground">
              No categories yet.
            </p>
          ) : (
            <nav className="flex flex-col gap-1">
              {categories.map((category) => (
                <SheetClose asChild key={category.id}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    className="flex items-center justify-between rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <span className="truncate">{category.name}</span>
                    <span aria-hidden className="text-xs">
                      →
                    </span>
                  </Link>
                </SheetClose>
              ))}
            </nav>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
