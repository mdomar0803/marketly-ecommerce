"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { resetFilters, setFilters } from "@/redux/features/productFilterSlice";
import { usePathname, useRouter } from "next/navigation";

export function SearchBar({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const [searchText, setSearchText] = useState<string>("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchText(value);

    if (value.trim() === "") {
      dispatch(setFilters({ title: "" }));
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    dispatch(resetFilters());
    dispatch(setFilters({ title: searchText.trim() }));

    if (pathname !== "/shop/1") {
      router.push("/shop/1");
    }
  };

  return (
    <form
      className={cn(
        "flex w-full items-center rounded-full border border-border bg-card p-1 shadow-soft transition-[box-shadow,border-color] focus-within:border-ring/60 focus-within:shadow-md focus-within:ring-4 focus-within:ring-ring/15",
        className,
      )}
      onSubmit={handleSearch}
      role="search"
    >
      <input
        value={searchText}
        onChange={handleInputChange}
        type="search"
        placeholder="Search for products..."
        aria-label="Search for products"
        className="h-11 flex-1 rounded-full bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <Button
        type="submit"
        className="flex h-10 shrink-0 items-center gap-2 rounded-full px-5"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Search</span>
      </Button>
    </form>
  );
}
