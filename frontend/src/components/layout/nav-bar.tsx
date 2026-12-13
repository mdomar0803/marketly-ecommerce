"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Menu, Phone } from "lucide-react";

import { useGetCategoriesQuery } from "@/redux/services/categoryApi";
import { cn } from "@/lib/utils";
import { mainNavLinks } from "@/lib/types/nav-links";

export function NavBar() {
  const [showCategories, setShowCategories] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: categories = [], isLoading, isError } = useGetCategoriesQuery();

  useEffect(() => {
    if (!showCategories) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowCategories(false);
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowCategories(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showCategories]);

  return (
    <div className="hidden border-y border-border/70 bg-card/60 backdrop-blur lg:block">
      <div className="container relative flex items-center justify-between">
        <div className="flex items-center">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setShowCategories((value) => !value)}
              aria-expanded={showCategories}
              aria-haspopup="true"
              aria-controls="browse-categories-menu"
              className="flex h-[50px] items-center gap-2.5 rounded-b-md bg-gradient-to-r from-primary to-primary/85 px-6 font-heading text-sm font-bold text-primary-foreground shadow-sm shadow-primary/30 transition-shadow hover:shadow-md hover:shadow-primary/40"
            >
              <Menu className="size-4" />
              Browse All Categories
              <ChevronDown
                className={cn(
                  "size-3 transition-transform",
                  showCategories && "rotate-180",
                )}
              />
            </button>

            {showCategories && (
              <div
                id="browse-categories-menu"
                className="absolute left-0 top-full z-40 w-72 rounded-md border border-border bg-popover py-2 shadow-lg"
              >
                {isLoading ? (
                  <p className="flex items-center gap-2 px-5 py-3 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Loading categories…
                  </p>
                ) : isError ? (
                  <p className="px-5 py-3 text-sm text-destructive">
                    Could not load categories.
                  </p>
                ) : categories.length === 0 ? (
                  <p className="px-5 py-3 text-sm text-muted-foreground">
                    No categories yet.
                  </p>
                ) : (
                  categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/shop?category=${encodeURIComponent(category.slug)}`}
                      onClick={() => setShowCategories(false)}
                      className="flex items-center justify-between px-5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                    >
                      <span className="truncate">{category.name}</span>
                      <span aria-hidden className="text-xs">
                        →
                      </span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <nav aria-label="Main">
          <ul className="flex items-center gap-1">
            {mainNavLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className={cn(
                    "relative flex h-[70px] items-center px-4 font-heading text-sm font-bold text-foreground transition-colors after:absolute after:bottom-4 after:left-4 after:right-4 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 after:content-[''] hover:text-primary hover:after:scale-x-100",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Phone className="size-8 text-primary" />
          <div className="leading-tight">
            <p className="font-heading text-xl font-bold text-primary">
              1900 888 123
            </p>
            <p className="text-xs text-muted-foreground">24/7 Support Center</p>
          </div>
        </div>
      </div>
    </div>
  );
}